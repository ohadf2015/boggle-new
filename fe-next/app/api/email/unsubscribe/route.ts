import { NextRequest, NextResponse } from 'next/server';
import { unsubscribeByToken } from '@/lib/email';
import { defaultLocale, locales } from '@/lib/i18n';

/**
 * GET /api/email/unsubscribe?token=xxx
 *
 * One-click unsubscribe endpoint for email links.
 * Validates the token and unsubscribes the user from daily challenge emails.
 *
 * Security: Uses secure random token stored in user's profile.
 */
/** Locale for the confirmation page: the player's saved language, else English. */
function pageLocale(request: NextRequest): string {
  for (const name of ['boggle_language', 'NEXT_LOCALE']) {
    const value = request.cookies.get(name)?.value;
    if (value && locales.includes(value)) return value;
  }
  return defaultLocale;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const page = `${baseUrl}/${pageLocale(request)}/unsubscribe`;

  // A person clicked this from an email: always land on the page, never raw JSON.
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    return NextResponse.redirect(`${page}?error=invalid`);
  }

  const result = await unsubscribeByToken(token);
  return NextResponse.redirect(result.success ? `${page}?success=true` : `${page}?error=invalid`);
}

/**
 * POST /api/email/unsubscribe
 *
 * Alternative unsubscribe endpoint for List-Unsubscribe-Post header.
 * Supports RFC 8058 one-click unsubscribe.
 */
export async function POST(request: NextRequest) {
  try {
    // Support both URL params and form body
    const { searchParams } = new URL(request.url);
    let token = searchParams.get('token');

    if (!token) {
      // Try to get from form body (RFC 8058 format)
      const formData = await request.formData().catch(() => null);
      if (formData) {
        token = formData.get('token') as string;
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Missing unsubscribe token' },
        { status: 400 }
      );
    }

    // Validate token format
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        { error: 'Invalid unsubscribe token format' },
        { status: 400 }
      );
    }

    const result = await unsubscribeByToken(token);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to unsubscribe' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully unsubscribed from daily challenge emails',
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[Unsubscribe] Error:', errorMessage);
    return NextResponse.json(
      { error: 'Failed to process unsubscribe request' },
      { status: 500 }
    );
  }
}
