import { NextRequest, NextResponse } from 'next/server';
import logger from '@/utils/logger';
import { isEmailServiceConfigured } from '@/lib/email';
import { runReengagementEmailBatch } from '@/lib/reengagementEmail';
import { captureApiError } from '@/utils/sentry';
import { isAuthorizedCronRequest } from '@/lib/cronAuth';

/**
 * POST /api/email/send-reengagement
 *
 * Cron endpoint to send re-engagement emails to inactive daily challenge players.
 * Secured with CRON_SECRET header (fail-closed). Should be called hourly.
 */
export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isEmailServiceConfigured()) {
    return NextResponse.json(
      { error: 'Email service not configured' },
      { status: 503 }
    );
  }

  try {
    const { sent, failed, total } = await runReengagementEmailBatch();
    logger.log(`[Reengagement Cron] Done: ${sent} sent, ${failed} failed of ${total} eligible`);
    return NextResponse.json({ success: true, sent, failed, total });
  } catch (error) {
    logger.error('[Reengagement Cron] Error:', error);
    captureApiError(
      error instanceof Error ? error : new Error(String(error)),
      '/api/email/send-reengagement',
      { method: 'POST', statusCode: 500 }
    );
    return NextResponse.json({ error: 'Failed to send re-engagement emails' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
