import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedCronRequest } from '@/lib/cronAuth';
import logger from '@/utils/logger';
import { getSupabaseAdmin } from '@/lib/email';
import { sendEmail } from '@/lib/email/send';
import { teacherPolarTrialDayBefore } from '@/lib/email/templates/teacherPolarTrialDayBefore';
import { teacherPolarTrialCanceledEnding } from '@/lib/email/templates/teacherPolarTrialCanceledEnding';
import {
  POLAR_TRIAL_DAY_BEFORE_BUCKET,
  noticeCoversCharge,
  pickPolarTrialDayBefore,
} from '@/lib/education/polarTrialDayBefore';
import {
  POLAR_TRIAL_DAY10_BUCKET,
  pickPolarTrialCanceledNote,
} from '@/lib/education/polarTrialDay10';
import { polarTrialDaysLeft } from '@/lib/education/polarTrial';
import type { TeacherLocale } from '@/lib/education/types';
import {
  buildPolarTrialDay10SentEvent,
  captureProFunnelServerEvent,
} from '@/lib/education/proFunnelServer';
import {
  recordTeacherTrialFunnelStep,
  TEACHER_TRIAL_EXPIRING_EVENT,
} from '@/lib/education/teacherTrialFunnel';
import { freePlanKeepers } from '@/lib/education/teacherPlanAccessServer';
import { captureApiError } from '@/utils/sentry';
import { withCronLock } from '@/backend/redis/locking';

/**
 * POST /api/cron/teacher-polar-trial-day10
 *
 * Hourly: the emails about the end of a live card trial of Teacher Pro.
 *   Not cancelled: one notice in the last 24 hours before the charge, with the date, the
 *   amount and a link that cancels in one tap.
 *   Cancelled: one note that nothing will be charged and when Pro ends.
 * Distinct from /api/cron/teacher-trial-reminders (the old no-card access window).
 *
 * Idempotency: subscription_events.event_type = 'polar_trial_day_before_sent' (once per
 * charge date) and 'polar_trial_day10_sent' (the cancelled note, once).
 * `?dry=1` plans and sends nothing.
 */

const DAY10_EVENT = 'polar_trial_day10_sent';
const DAY_BEFORE_EVENT = 'polar_trial_day_before_sent';

interface SubRow {
  user_id: string;
  tier: string;
  status: string;
  source: string | null;
  current_period_end: string | null;
  cancel_at_period_end?: boolean | null;
}

type Bucket = typeof POLAR_TRIAL_DAY10_BUCKET | typeof POLAR_TRIAL_DAY_BEFORE_BUCKET;

interface AccessRow {
  user_id: string;
  email: string;
  full_name: string;
  locale: string | null;
}

const LOCALES: TeacherLocale[] = ['en', 'he', 'sv', 'ja', 'es', 'ru'];

function asLocale(raw: string | null | undefined): TeacherLocale {
  return LOCALES.includes(raw as TeacherLocale) ? (raw as TeacherLocale) : 'en';
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const dry = request.nextUrl.searchParams.get('dry') === '1';

  try {
    const locked = await withCronLock('teacher-polar-trial-day10', 120_000, async () => {
      const supabase = getSupabaseAdmin();
      if (!supabase) throw new Error('no service-role client');

      const { data: subData, error: subError } = await supabase
        .from('subscriptions')
        .select('user_id, tier, status, source, current_period_end, cancel_at_period_end')
        .eq('tier', 'pro')
        .eq('status', 'trialing');
      if (subError) throw new Error(`subscriptions select failed: ${subError.message}`);

      const subs = (subData ?? []) as SubRow[];
      const userIds = subs.map((s) => s.user_id).filter(Boolean);
      if (userIds.length === 0) {
        return { sent: 0, failed: 0, due: 0 };
      }

      const { data: sentRows, error: sentError } = await supabase
        .from('subscription_events')
        .select('user_id, event_type, payload')
        .in('event_type', [DAY10_EVENT, DAY_BEFORE_EVENT])
        .in('user_id', userIds);
      if (sentError) throw new Error(`subscription_events select failed: ${sentError.message}`);
      type SentRow = { user_id: string | null; event_type: string; payload?: { charge_at?: unknown } | null };
      const chargeAtByUser = new Map(subs.map((s) => [s.user_id, s.current_period_end]));
      const sentCanceledNote = new Set<string>();
      const sentDayBefore = new Set<string>();
      for (const r of (sentRows ?? []) as SentRow[]) {
        if (!r.user_id) continue;
        if (r.event_type !== DAY_BEFORE_EVENT) sentCanceledNote.add(r.user_id);
        else if (noticeCoversCharge(r.payload, chargeAtByUser.get(r.user_id) ?? null)) sentDayBefore.add(r.user_id);
      }

      const { data: accessData, error: accessError } = await supabase
        .from('teacher_access_requests')
        .select('user_id, email, full_name, locale')
        .eq('status', 'approved')
        .in('user_id', userIds);
      if (accessError) throw new Error(`teacher_access_requests select failed: ${accessError.message}`);

      const accessByUser = new Map<string, AccessRow>();
      for (const row of (accessData ?? []) as AccessRow[]) {
        if (!row.user_id || !row.email) continue;
        if (!accessByUser.has(row.user_id)) accessByUser.set(row.user_id, row);
      }
      // Checkout does not require an approved request, and every trialist was promised this notice.
      for (const id of userIds) {
        if (accessByUser.has(id)) continue;
        const { data } = await supabase.auth.admin.getUserById(id);
        const u = data?.user;
        if (!u?.email) continue;
        const meta = (u.user_metadata ?? {}) as Record<string, string | undefined>;
        accessByUser.set(id, { user_id: id, email: u.email, full_name: meta.full_name || meta.name || '', locale: meta.locale ?? null });
      }

      const now = Date.now();
      const due: Array<{ sub: SubRow; access: AccessRow; daysLeft: number; bucket: Bucket }> = [];
      const seenEmail = new Set<string>();
      for (const sub of subs) {
        const access = accessByUser.get(sub.user_id);
        if (!access) continue;
        const emailKey = access.email.trim().toLowerCase();
        if (seenEmail.has(emailKey)) continue;
        const alreadySent = [
          ...(sentCanceledNote.has(sub.user_id) ? [POLAR_TRIAL_DAY10_BUCKET] : []),
          ...(sentDayBefore.has(sub.user_id) ? [POLAR_TRIAL_DAY_BEFORE_BUCKET] : []),
        ];
        const signals = {
          tier: sub.tier,
          status: sub.status,
          source: sub.source,
          currentPeriodEnd: sub.current_period_end,
          cancelAtPeriodEnd: sub.cancel_at_period_end ?? null,
          alreadySent,
          nowMs: now,
        };
        // Never both: the charge notice skips a cancelled trial, the note needs one.
        const bucket: Bucket | null = pickPolarTrialDayBefore(signals) ?? pickPolarTrialCanceledNote(signals);
        if (!bucket) {
          if (alreadySent.length) seenEmail.add(emailKey);
          continue;
        }
        const daysLeft = polarTrialDaysLeft(sub.current_period_end, now);
        if (daysLeft === null) continue;
        seenEmail.add(emailKey);
        due.push({ sub, access, daysLeft, bucket });
      }

      logger.log(
        `[Polar Day10] ${due.length} teachers due an email about the end of their trial${dry ? ' (dry run)' : ''}`,
      );

      if (dry) {
        return {
          dry: true,
          due: due.length,
          plan: due.map(({ access, sub, daysLeft, bucket }) => ({
            bucket,
            user_id: sub.user_id,
            email: access.email,
            locale: asLocale(access.locale),
            expires: sub.current_period_end,
            daysLeft,
          })),
        };
      }

      const keepers = await freePlanKeepers(supabase, due.map((d) => d.sub.user_id));
      let sent = 0;
      let failed = 0;
      for (const { sub, access, daysLeft, bucket } of due) {
        const locale = asLocale(access.locale);
        const isDayBefore = bucket === POLAR_TRIAL_DAY_BEFORE_BUCKET;
        const tpl = isDayBefore
          ? teacherPolarTrialDayBefore({ full_name: access.full_name || 'Teacher', locale, chargeAt: sub.current_period_end! })
          : teacherPolarTrialCanceledEnding({
              full_name: access.full_name || 'Teacher',
              locale,
              endsAt: sub.current_period_end!,
              keepsFreePlan: keepers === null || keepers.has(sub.user_id),
            });
        // The ledger row goes in first: this runs every hour, so an email that was sent but
        // not recorded would be sent again every hour until the charge.
        const { data: claim, error: markError } = await supabase
          .from('subscription_events')
          .insert({
            user_id: sub.user_id,
            event_type: isDayBefore ? DAY_BEFORE_EVENT : DAY10_EVENT,
            subscription_id: null,
            payload: { bucket: isDayBefore ? bucket : 'canceled-ending', days_left: daysLeft, charge_at: isDayBefore ? sub.current_period_end : null },
          })
          .select('id')
          .single();
        if (markError || !claim) {
          failed++;
          logger.error(`[Polar Day10] could not record the email for ${sub.user_id}, not sending yet: ${markError?.message ?? 'no row'}`);
          continue;
        }
        // A charge is about money on their card, so it goes out as account mail, not as a nudge.
        const result = await sendEmail({ to: access.email, subject: tpl.subject, html: tpl.html, stream: isDayBefore ? 'transactional' : 'lifecycle' });
        if (!result.ok) {
          failed++;
          logger.error(`[Polar Day10] send failed for ${sub.user_id}: ${result.error}`);
          // Give the slot back so the next hourly run tries again.
          const { error: releaseError } = await supabase.from('subscription_events').delete().eq('id', (claim as { id: string }).id);
          if (releaseError) logger.error(`[Polar Day10] could not release the slot for ${sub.user_id}: ${releaseError.message}`);
          continue;
        }
        // Durable funnel step: the trial entered its expiring window (the notice
        // above is the proof). Deduped per teacher per day — the send ledger
        // already guarantees one notice per run bucket.
        await recordTeacherTrialFunnelStep({
          userId: sub.user_id,
          eventType: TEACHER_TRIAL_EXPIRING_EVENT,
          payload: { bucket, days_left: daysLeft },
          dedupe: { withinMs: 24 * 60 * 60 * 1000 },
        });
        try {
          if (!isDayBefore) captureProFunnelServerEvent(buildPolarTrialDay10SentEvent(sub.user_id, daysLeft, 'canceled-ending'));
        } catch {
          /* analytics must never block the send ledger */
        }
        sent++;
      }

      logger.log(`[Polar Day10] Completed: ${sent} sent, ${failed} failed of ${due.length} due`);
      return { due: due.length, sent, failed };
    });

    if (locked.status === 'skipped') {
      return NextResponse.json({ success: true, skipped: true, reason: 'already-running' });
    }
    return NextResponse.json({ success: true, ...locked.result });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('[Polar Day10] Error:', errorMessage);
    captureApiError(
      error instanceof Error ? error : new Error(String(error)),
      '/api/cron/teacher-polar-trial-day10',
      { method: 'POST', statusCode: 500 },
    );
    return NextResponse.json({ error: 'Failed to send the end-of-trial emails' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
