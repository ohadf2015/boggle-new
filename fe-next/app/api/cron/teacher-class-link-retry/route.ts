/**
 * Hourly second chance for the automatic class-link email (lib/education/classLinkRetry.ts): a class made while the
 * mail provider refused (daily quota used up) gets its link once sending works again. Dedupes on the same claims as
 * the first send, so a class never gets it twice.
 */
import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedCronRequest } from '@/lib/cronAuth';
import logger from '@/utils/logger';
import { getSupabaseAdmin } from '@/lib/email';
import { retryMissedClassLinks } from '@/lib/education/classLinkRetry';
import { writeHeartbeat } from '@/lib/education/lifecycleLedger';
import { captureApiError } from '@/utils/sentry';
import { withCronLock } from '@/backend/redis/locking';

export const maxDuration = 120;
const JOB = 'teacher-class-link-retry';

export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const locked = await withCronLock(JOB, 120_000, async () => {
      const admin = getSupabaseAdmin();
      if (!admin) throw new Error('no service-role client');
      const now = new Date();
      const summary = await retryMissedClassLinks(admin, now);
      await writeHeartbeat(admin, JOB, { ...summary }, now);
      logger.log(`[Class Link Retry] ${JSON.stringify(summary)}`);
      return summary;
    });
    if (locked.status === 'skipped') return NextResponse.json({ success: true, skipped: true, reason: 'already-running' });
    return NextResponse.json({ success: true, ...locked.result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error('[Class Link Retry] Error:', message);
    captureApiError(error instanceof Error ? error : new Error(message), '/api/cron/teacher-class-link-retry', { method: 'POST', statusCode: 500 });
    return NextResponse.json({ error: 'Failed to retry class-link emails' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
