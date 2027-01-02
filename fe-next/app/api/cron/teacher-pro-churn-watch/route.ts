import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedCronRequest } from '@/lib/cronAuth';
import { getPolarClient, getProProductId } from '@/lib/polar';
import { sendEmail } from '@/lib/email/send';
import { SCHOOL_LEAD_NOTIFY_TO } from '@/lib/education/schoolLeadNotify';
import {
  TEACHER_PRO_CHURN_REDIS_KEY,
  detectChurnTransitions,
  inactivePayerReasons,
  parseStoredSnapshots,
  snapshotFromPolar,
  type PolarSubscriptionLike,
  type TeacherProSubSnapshot,
} from '@/lib/education/teacherProChurnWatch';
import { findPlansWithoutAccount } from '@/lib/account/planWithoutAccount';
import { processDunningForPastDueSubs } from '@/lib/education/dunning';
import { escapeTelegramMarkdownV2, sendTelegramMessage } from '@/lib/telegram';
import { withCronLock } from '@/backend/redis/locking';
import { getSharedRedisClient } from '@/backend/redis/connection';
import { captureApiError } from '@/utils/sentry';
import logger from '@/utils/logger';
import { createAdminClient } from '@/utils/supabase/admin';

/**
 * GET/POST /api/cron/teacher-pro-churn-watch
 *
 * Daily Polar poll of Teacher Pro subscriptions. On a transition to
 * past_due/canceled/unpaid (or cancel_at_period_end, or the row vanishing)
 * Telegram Ohad; email is the fallback if Telegram is down.
 *
 * Idempotency is the Redis snapshot at TEACHER_PRO_CHURN_REDIS_KEY — same
 * fingerprint two days in a row sends nothing. `?dry=1` never notifies and
 * never writes the snapshot.
 *
 * Security: CRON_SECRET via x-cron-secret or Authorization: Bearer.
 */
async function loadLastSnapshots(): Promise<TeacherProSubSnapshot[] | null> {
  const redis = getSharedRedisClient();
  if (!redis) return null;
  try {
    const raw = await redis.get(TEACHER_PRO_CHURN_REDIS_KEY);
    return parseStoredSnapshots(raw);
  } catch (err) {
    logger.warn('[TeacherPro Churn] redis get failed; treating as first run', err);
    return null;
  }
}

async function saveSnapshots(curr: TeacherProSubSnapshot[]): Promise<void> {
  const redis = getSharedRedisClient();
  if (!redis) return;
  try {
    await redis.set(TEACHER_PRO_CHURN_REDIS_KEY, JSON.stringify(curr));
  } catch (err) {
    logger.warn('[TeacherPro Churn] redis set failed; next run may re-notify', err);
  }
}

async function listTeacherProSubs(): Promise<{ curr: TeacherProSubSnapshot[]; rows: Array<Record<string, unknown>> }> {
  const client = getPolarClient();
  const productId = getProProductId();
  const [live, inactive] = await Promise.all([
    client.listSubscriptions({ productId, active: true, limit: 100 }),
    client.listSubscriptions({ productId, active: false, limit: 100 }),
  ]);
  const byId = new Map<string, TeacherProSubSnapshot>();
  const rows = [...(live.items ?? []), ...(inactive.items ?? [])];
  for (const row of rows) {
    const snap = snapshotFromPolar(row as PolarSubscriptionLike);
    if (snap) byId.set(snap.id, snap);
  }
  return { curr: [...byId.values()], rows };
}

/** Repeats every day until the plan is ended. Fail open, like the lookup below. */
async function deletedAccountReasons(rows: Array<Record<string, unknown>>): Promise<string[]> {
  try {
    const admin = createAdminClient();
    if (!admin) return [];
    const ids = await findPlansWithoutAccount(rows, admin);
    return ids.map((id) => `subscription ${id} is live but its account no longer exists: end it in Polar`);
  } catch (err) {
    logger.warn('[TeacherPro Churn] account lookup failed; skipping the deleted-account check', err);
    return [];
  }
}

// Fail open: a lookup error must not mask the billing alerts.
async function lastLiveGameByEmail(emails: string[]): Promise<Map<string, string> | null> {
  const out = new Map<string, string>();
  try {
    const admin = createAdminClient();
    if (!admin) return null;
    if (emails.length === 0) return out;
    const { data: users } = await admin.from('teacher_access_requests').select('user_id, email').in('email', emails).not('user_id', 'is', null);
    for (const u of users ?? []) {
      const { data } = await admin
        .from('classroom_rounds')
        .select('completed_at')
        .eq('teacher_id', u.user_id)
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false })
        .limit(1);
      if (data?.[0]?.completed_at) out.set(String(u.email).toLowerCase(), data[0].completed_at);
    }
  } catch (err) {
    logger.warn('[TeacherPro Churn] activity lookup failed; skipping inactivity check', err);
    return null;
  }
  return out;
}

function formatTelegram(reasons: string[], curr: TeacherProSubSnapshot[]): string {
  const e = escapeTelegramMarkdownV2;
  const lines = [
    '*LexiClash Teacher Pro churn watch*',
    '',
    ...reasons.map((r) => `\\- ${e(r)}`),
  ];
  if (curr.length > 0) {
    lines.push('');
    for (const sub of curr) {
      lines.push(e(`${sub.id} ${sub.status} cancel_at_period_end=${sub.cancelAtPeriodEnd}`));
    }
  }
  lines.push('');
  lines.push(e('Polar: https://polar.sh/dashboard'));
  return lines.join('\n');
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const dry = request.nextUrl.searchParams.get('dry') === '1';

  try {
    const locked = await withCronLock('teacher-pro-churn-watch', 60_000, async () => {
      const { curr, rows } = await listTeacherProSubs();
      const prev = await loadLastSnapshots();
      const transition = detectChurnTransitions(prev, curr);
      const dunning = await processDunningForPastDueSubs(curr, { dry });
      const orphaned = await deletedAccountReasons(rows);
      if (orphaned.length > 0) {
        transition.reasons.push(...orphaned);
        transition.shouldNotify = true;
      }
      // Mondays only: a weekly nudge while a payer idles, no extra Redis state.
      if (new Date().getUTCDay() === 1) {
        const emails = curr.map((c) => c.email?.trim().toLowerCase()).filter((e): e is string => !!e);
        const lastActive = await lastLiveGameByEmail(emails);
        const idle = lastActive ? inactivePayerReasons(curr, lastActive, Date.now()) : [];
        if (idle.length > 0) {
          transition.reasons.push(...idle);
          transition.shouldNotify = true;
        }
      }

      logger.log(
        `[TeacherPro Churn] subs=${curr.length} notify=${transition.shouldNotify}` +
          `${dry ? ' (dry run)' : ''}`,
      );

      if (dry) {
        return {
          dry: true,
          count: curr.length,
          shouldNotify: transition.shouldNotify,
          reasons: transition.reasons,
          statuses: curr.map((s) => ({ id: s.id, status: s.status, cancelAtPeriodEnd: s.cancelAtPeriodEnd })),
          dunning,
        };
      }

      let telegram = false;
      let emailed = false;
      if (transition.shouldNotify) {
        telegram = await sendTelegramMessage(formatTelegram(transition.reasons, curr));
        if (!telegram) {
          const result = await sendEmail({
            to: SCHOOL_LEAD_NOTIFY_TO,
            subject: `LexiClash Teacher Pro churn: ${transition.reasons[0] ?? 'status change'}`,
            html: `<p>Teacher Pro Polar watch fired.</p><ul>${transition.reasons
              .map((r) => `<li>${r}</li>`)
              .join('')}</ul>`,
          });
          emailed = result.ok;
          if (!result.ok) {
            logger.error(`[TeacherPro Churn] telegram+email failed: ${result.error}`);
          }
        }
      }

      await saveSnapshots(curr);
      return {
        count: curr.length,
        shouldNotify: transition.shouldNotify,
        notified: transition.shouldNotify && (telegram || emailed),
        telegram,
        emailed,
        reasons: transition.reasons,
        dunning,
      };
    });

    if (locked.status === 'skipped') {
      return NextResponse.json({ success: true, skipped: true, reason: 'already-running' });
    }
    return NextResponse.json({ success: true, ...locked.result });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('[TeacherPro Churn] Error:', errorMessage);
    captureApiError(
      error instanceof Error ? error : new Error(String(error)),
      '/api/cron/teacher-pro-churn-watch',
      { method: 'POST', statusCode: 500 },
    );
    return NextResponse.json({ error: 'Failed to watch Teacher Pro churn' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
