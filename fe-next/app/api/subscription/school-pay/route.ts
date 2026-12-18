import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkApiRateLimit, rateLimitResponse } from '@/lib/apiRateLimit';
import { isNativeAppUserAgent } from '@/lib/native/nativeHandoff';
import { getPolarClient } from '@/lib/polar';
import { productionRefusesSandbox } from '@/lib/polarBillingRuntime';
import { createAdminClient } from '@/utils/supabase/admin';
import { locales, defaultLocale } from '@/i18n/config';
import { liveProviderSubscription } from '@/lib/education/pro/liveProviderSubscription';
import { signSchoolPay, verifySchoolPay } from '@/lib/education/pro/schoolPayToken';
import { getYearProductId } from '@/lib/education/pro/yearWebhook';
import logger from '@/utils/logger';

const unavailable = () => NextResponse.json({ error: 'not_available' }, { status: 503 });

/** GET: the signed-in teacher's "my school pays" token. It only lets someone pay for this teacher's year. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !getYearProductId()) return unavailable();
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ token: signSchoolPay(user.id, secret, Date.now()) });
}

/** POST { token, locale }: a checkout for whoever opened the link. No sign-in: the token names the teacher. */
export async function POST(request: NextRequest) {
  if (isNativeAppUserAgent(request.headers.get('user-agent'))) return NextResponse.json({ error: 'not_in_app' }, { status: 403 });
  const limit = checkApiRateLimit(request, 'school-pay', { maxRequests: 10, windowMs: 60_000 });
  if (!limit.success) return rateLimitResponse(limit);
  const secret = process.env.CRON_SECRET;
  const productId = getYearProductId();
  const hosts = [request.headers.get('x-forwarded-host'), request.headers.get('host')];
  if (!secret || !productId || !process.env.POLAR_ACCESS_TOKEN || productionRefusesSandbox({ hosts })) return unavailable();

  let body: { token?: unknown; locale?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    /* an unreadable body has no token and is refused below */
  }
  const teacherId = typeof body.token === 'string' ? verifySchoolPay(body.token, secret, Date.now()) : null;
  if (!teacherId) return NextResponse.json({ error: 'bad_link' }, { status: 400 });
  const live = await liveProviderSubscription(teacherId);
  if (live === 'live') return NextResponse.json({ error: 'already_subscribed' }, { status: 409 });
  if (live === 'error') return unavailable();

  const locale = (locales as readonly string[]).includes(String(body.locale)) ? String(body.locale) : defaultLocale;
  try {
    const admin = createAdminClient();
    if (!admin) return unavailable();
    const { data, error } = await admin.auth.admin.getUserById(teacherId);
    if (error && error.status !== 404) return unavailable();
    const email = data?.user?.email;
    if (!email) return NextResponse.json({ error: 'bad_link' }, { status: 400 });

    const { url } = await getPolarClient().createCheckout({
      userId: teacherId,
      productId,
      email,
      locale,
      allowTrial: false,
      paidBySchool: true,
      redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/${locale}/teacher/upgrade?plan=school&paid=1`,
    });
    return NextResponse.json({ url });
  } catch (err) {
    logger.error('School pay checkout failed:', err);
    return NextResponse.json({ error: 'checkout_failed' }, { status: 500 });
  }
}
