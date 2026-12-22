import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { createAdminClient } from '@/utils/supabase/admin';
import { isQaEmail } from '@/backend/utils/educationRoundTelemetry';
import { isAnyTestAccount } from '@/lib/education/eduTestAccount';
import { emitTeacherProUpgradeShown, emitTeacherProUpgradeClicked } from '@/lib/education/proFunnelServer';
import { captureEduServerEvents } from '@/backend/utils/educationTelemetry';
import {
  recordTeacherTrialFunnelStep,
  TEACHER_TRIAL_PAYWALL_VIEWED_EVENT,
} from '@/lib/education/teacherTrialFunnel';
import { isBillingBanner } from '@/lib/education/capWallBeacon';

/**
 * POST /api/education/teacher/upgrade-event
 *
 * Server emit for Teacher Pro demonstrated-value upgrade CTAs:
 * - teacher_pro_upgrade_shown
 * - teacher_pro_upgrade_clicked
 *
 * Always stamps $host via captureEduServerEvents and captures growth twin.
 * Unauthenticated calls use anonymous-teacher distinctId. Never fails.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthedUser(request);
    let body: {
      event?: unknown;
      placement?: unknown;
      reason?: unknown;
      count?: unknown;
      limit?: unknown;
      locale?: unknown;
      trial_eligible?: unknown;
      trial_sent?: unknown;
      banner?: unknown;
      classroom_id?: unknown;
      source?: unknown;
    } = {};

    try {
      const raw = await request.text();
      if (raw.trim()) body = JSON.parse(raw);
    } catch {
      body = {};
    }

    const event = typeof body.event === 'string' ? body.event : '';
    const placement = typeof body.placement === 'string' ? body.placement : 'unknown';
    const reason = typeof body.reason === 'string' ? body.reason : undefined;
    const count = typeof body.count === 'number' && Number.isFinite(body.count) ? body.count : undefined;
    const limit = typeof body.limit === 'number' && Number.isFinite(body.limit) ? body.limit : null;
    const locale = typeof body.locale === 'string' ? body.locale : null;
    const trialEligible = body.trial_eligible === true;
    const trialSent = body.trial_sent === true;
    // Allowlist: an unknown banner name is stored as null rather than as free text.
    const banner = isBillingBanner(body.banner) ? body.banner : null;
    const classroomId = typeof body.classroom_id === 'string' ? body.classroom_id.slice(0, 64) : null;
    const source = typeof body.source === 'string' ? body.source.slice(0, 64) : null;

    let isTestAccount = false;
    if (user) {
      isTestAccount = isQaEmail(user.email) || (await isAnyTestAccount(createAdminClient(), [user.id]));
    }

    const payload = {
      teacherId: user?.id ?? null,
      placement,
      reason,
      count,
      limit,
      locale,
      isTestAccount,
    };

    if (event === 'teacher_pro_upgrade_shown') {
      emitTeacherProUpgradeShown(payload);
      // Durable funnel step: the paywall was actually shown to a signed-in,
      // non-test teacher. Once per teacher per day — views are frequent.
      if (user && !isTestAccount) {
        await recordTeacherTrialFunnelStep({
          userId: user.id,
          eventType: TEACHER_TRIAL_PAYWALL_VIEWED_EVENT,
          payload: { placement, ...(reason ? { reason } : {}), locale },
          dedupe: { withinMs: 24 * 60 * 60 * 1000 },
        });
        // The daily paywall row keeps whichever surface was seen first. A
        // student-cap impression has to survive that, or a new class made to
        // dodge the cap is invisible.
        if (placement.startsWith('student_cap')) {
          await recordTeacherTrialFunnelStep({
            userId: user.id,
            eventType: 'student_cap_impression',
            payload: { placement, locale },
            dedupe: { withinMs: 60 * 60 * 1000 },
          });
        }
      }
    } else if (event === 'teacher_pro_upgrade_clicked') {
      emitTeacherProUpgradeClicked(payload);
    } else if (event === 'class_link_nudge_shown' || event === 'class_link_send_clicked') {
      const distinctId = user?.id || 'anonymous-teacher';
      captureEduServerEvents([{
        distinctId,
        event,
        properties: {
          placement,
          classroom_id: classroomId,
          source,
          is_test_account: isTestAccount,
          teacher_id: user?.id ?? null,
        },
      }]);
      const admin = createAdminClient();
      if (admin && user && !isTestAccount) {
        await admin.from('subscription_events').insert({
          user_id: user.id,
          event_type: event,
          payload: { placement, classroom_id: classroomId, source },
        });
      }
    } else if (
      event === 'class_limit_modal_shown' ||
      event === 'class_limit_modal_clicked' ||
      event === 'billing_banner_shown' ||
      event === 'billing_banner_clicked'
    ) {
      const distinctId = user?.id || 'anonymous-teacher';
      captureEduServerEvents([{
        distinctId,
        event,
        properties: {
          product: 'teacher_pro',
          placement,
          reason,
          count,
          limit,
          locale,
          trial_eligible: trialEligible,
          trial_sent: trialSent,
          banner,
          is_test_account: isTestAccount,
          teacher_id: user?.id ?? null,
        },
      }]);
      const admin = createAdminClient();
      if (admin && user && !isTestAccount) {
        await admin.from('subscription_events').insert({
          user_id: user.id,
          event_type: event,
          payload: {
            placement,
            reason,
            trial_eligible: trialEligible,
            trial_sent: trialSent,
            banner,
            locale,
          },
        });
      }
    } else {
      return NextResponse.json({ error: 'invalid event' }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
