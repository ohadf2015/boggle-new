import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkTeacherSubscription } from '@/lib/subscriptions';
import { polarTrialExpires } from '@/lib/education/polarTrial';
import { getPolarClient } from '@/lib/polar';
import { createAdminClient } from '@/utils/supabase/admin';
import { accessTrialExpiryAny, teacherRanClassGame } from '@/lib/education/accessTrialServer';
import { isWaitingForFirstClassGame } from '@/lib/education/classGameHistory';
import { latestPendingCheckout, type PendingCheckoutEventRow } from '@/lib/education/pendingCheckout';
import { latestAbandonReason } from '@/lib/education/checkoutBounce';
import { withTimeout } from '@/lib/server/routeTimeout';
import logger from '@/utils/logger';
import { isNativeAppUserAgent } from '@/lib/native/nativeHandoff';
import { canUseBillingPortal } from '@/lib/education/billingPortal';
import { recordTeacherTrialFunnelStep, TEACHER_TRIAL_ACTIVE_EVENT } from '@/lib/education/teacherTrialFunnel';

const PENDING_CHECKOUT_LOOKUP_TIMEOUT_MS = 800;

/**
 * Durable funnel step: a trialing teacher came back to the product (this route
 * backs every Teacher surface). Written once per teacher, never blocks the
 * status answer, and skipped for QA accounts.
 */
async function recordTrialActive(userId: string): Promise<void> {
  try {
    if (await profileIsTestAccount(userId)) return;
    await withTimeout(
      recordTeacherTrialFunnelStep({
        userId,
        eventType: TEACHER_TRIAL_ACTIVE_EVENT,
        dedupe: 'ever',
      }),
      PENDING_CHECKOUT_LOOKUP_TIMEOUT_MS,
    );
  } catch {
    /* funnel telemetry must never break the status route */
  }
}

async function profileIsTestAccount(userId: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;
  try {
    const { data } = await withTimeout(
      Promise.resolve(admin.from('profiles').select('is_test_account').eq('id', userId).maybeSingle()),
      PENDING_CHECKOUT_LOOKUP_TIMEOUT_MS,
    );
    return (data as { is_test_account?: boolean | null } | null)?.is_test_account === true;
  } catch {
    return false;
  }
}

const NO_PENDING = {
  pending: false,
  mode: null as 'trial' | 'paid' | null,
  startedAt: null as string | null,
  abandonReason: null as string | null,
};

async function resolvePendingCheckout(userId: string): Promise<typeof NO_PENDING> {
  try {
    const admin = createAdminClient();
    if (!admin) return NO_PENDING;
    if (await profileIsTestAccount(userId)) return NO_PENDING;
    const { data, error } = await withTimeout(
      Promise.resolve(
        admin
          .from('subscription_events')
          .select('event_type, created_at, payload')
          .eq('user_id', userId),
      ),
      PENDING_CHECKOUT_LOOKUP_TIMEOUT_MS,
    );
    if (error || !Array.isArray(data)) return NO_PENDING;
    const events = data as PendingCheckoutEventRow[];
    const latest = latestPendingCheckout({ events, hasPro: false });
    if (!latest) return NO_PENDING;
    return {
      pending: true,
      mode: latest.mode,
      startedAt: latest.startedAt,
      abandonReason: latestAbandonReason(events, latest.startedMs),
    };
  } catch (err) {
    logger.warn('Pending checkout lookup failed:', err);
    return NO_PENDING;
  }
}

/**
 * True once any webhook for this teacher was marked as a Polar trial.
 * No trial column — the event payload is the record that blocks a second trial.
 * A lookup failure is "not used": the live `trialing` row still hides the CTA.
 */
async function hasPolarTrialEvent(userId: string): Promise<boolean> {
  try {
    const admin = createAdminClient();
    if (!admin) return false;
    const { data, error } = await admin
      .from('subscription_events')
      .select('id')
      .eq('user_id', userId)
      .contains('payload', { trial: true })
      .limit(1);
    if (error) return false;
    return Array.isArray(data) && data.length > 0;
  } catch (err) {
    logger.warn('Polar trial marker lookup failed:', err);
    return false;
  }
}

/**
 * GET /api/subscription/status
 * Get the current subscription status and portal URL for the authenticated teacher
 *
 * Response:
 * - 200: { has_pro, tier, status, source, grant_expired, portal_url, current_period_end,
 *          cancel_at_period_end, trial_expires, trial_used, access_trial_expires, access_trial_ended,
 *          access_trial_waiting (never ran a class game: the 14 days start at the first one),
 *          pending_checkout, pending_checkout_mode ('trial'|'paid'|null),
 *          pending_checkout_started_at, checkout_abandon_reason,
 *          grant: { id, expires_at, days, note, welcomed } | null }
 *   trial_expires is the ISO trial end while status is trialing, else null.
 *   trial_used is true once a Polar trial has started (no second free trial).
 * - 401: Unauthorized
 * - 500: Server error
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthedUser(request, { writes: true });
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscription = await checkTeacherSubscription(user.id);
    const isGrant = subscription.source === 'admin_grant';

    // Portal only for a provider subscription. A granted teacher has no Polar
    // customer, so the call could only fail and log a warning on every load.
    // A past_due row keeps the portal after the in-app grace ends: updating the card is the
    // one fix, and a new checkout would start a second subscription.
    let portalUrl: string | null = null;
    if (canUseBillingPortal(subscription)) {
      try {
        const client = getPolarClient();
        portalUrl = await client.createCustomerPortalUrl(user.id);
      } catch (err) {
        logger.warn('Failed to fetch portal URL:', err);
        // Continue even if portal URL fetch fails
      }
    }

    // The grant record drives the one-time "you're on Pro" celebration and the
    // "gifted until" copy. Read with service-role: the teacher's own-row policy
    // exists, but this route may run on a bearer token where the request-scoped
    // client has no session.
    let grant: { id: string; expires_at: string; days: number; note: string | null; welcomed: boolean } | null = null;
    if (isGrant) {
      const admin = createAdminClient();
      if (admin) {
        const { data } = await admin
          .from('teacher_pro_grants')
          .select('id, expires_at, days, note, welcomed_at')
          .eq('user_id', user.id)
          .is('revoked_at', null)
          .order('expires_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        const g = data as { id: string; expires_at: string; days: number; note: string | null; welcomed_at: string | null } | null;
        if (g) grant = { id: g.id, expires_at: g.expires_at, days: g.days, note: g.note, welcomed: !!g.welcomed_at };
      }
    }

    const trialExpires = polarTrialExpires(subscription);
    const onPolarTrial = trialExpires !== null || (
      subscription.status === 'trialing' &&
      subscription.tier === 'pro' &&
      subscription.source !== 'admin_grant'
    );
    const trialUsed = onPolarTrial || await hasPolarTrialEvent(user.id);
    if (onPolarTrial) await recordTrialActive(user.id);
    const accessTrialEnd = subscription.has_pro ? null : await accessTrialExpiryAny(user.id);
    const accessTrialLiveNow = accessTrialEnd !== null && Date.parse(accessTrialEnd) > Date.now();
    const accessTrialExpires = accessTrialLiveNow ? accessTrialEnd : null;
    // Known to have had (and finished) the free access trial: no second trial is offered.
    const accessTrialEnded = accessTrialEnd !== null && !accessTrialLiveNow;
    // Never ran a class game: their 14 days start at the first one, so the app says that
    // instead of a countdown or "your trial has ended". Checkout eligibility is unchanged.
    const accessTrialWaiting =
      accessTrialEnd !== null && !onPolarTrial
        ? isWaitingForFirstClassGame({ hasAccessWindow: true, ranClassGame: await teacherRanClassGame(user.id), onCardTrial: onPolarTrial })
        : false;
    const pending = subscription.has_pro ? NO_PENDING : await resolvePendingCheckout(user.id);

    return NextResponse.json({
      has_pro: subscription.has_pro,
      tier: subscription.tier,
      status: subscription.status,
      source: subscription.source,
      grant_expired: subscription.grant_expired,
      portal_url: isNativeAppUserAgent(request.headers.get('user-agent')) ? null : portalUrl,
      current_period_end: subscription.current_period_end,
      cancel_at_period_end: subscription.cancel_at_period_end,
      cancel_reason: subscription.cancel_reason,
      trial_expires: trialExpires,
      trial_used: trialUsed,
      access_trial_expires: accessTrialExpires,
      access_trial_ended: accessTrialEnded,
      access_trial_waiting: accessTrialWaiting,
      pending_checkout: pending.pending,
      pending_checkout_mode: pending.mode,
      pending_checkout_started_at: pending.startedAt,
      checkout_abandon_reason: pending.abandonReason,
      grant,
    });
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error';
    logger.error('Exception in GET /api/subscription/status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription status' },
      { status: 500 }
    );
  }
}
