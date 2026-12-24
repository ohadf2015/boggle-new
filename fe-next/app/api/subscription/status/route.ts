import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkTeacherSubscription } from '@/lib/subscriptions';
import { polarTrialExpires } from '@/lib/education/polarTrial';
import { getPolarClient } from '@/lib/polar';
import { createAdminClient } from '@/utils/supabase/admin';
import { accessTrialExpiryAny, teacherRanClassGame } from '@/lib/education/accessTrialServer';
import { teacherPlanAccess } from '@/lib/education/teacherPlanAccessServer';
import { isWaitingForFirstClassGame } from '@/lib/education/classGameHistory';
import { countClassGamesThisMonth } from '@/lib/education/liveGameCap';
import { latestPendingCheckout, type PendingCheckoutEventRow } from '@/lib/education/pendingCheckout';
import { latestAbandonReason } from '@/lib/education/checkoutBounce';
import { withTimeout } from '@/lib/server/routeTimeout';
import { isYearGrantReason } from '@/lib/education/pro/yearPlan';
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
async function liveGamesThisMonth(userId: string): Promise<number | null> {
  try {
    const admin = createAdminClient();
    return admin ? await countClassGamesThisMonth(admin, userId) : null;
  } catch (error) {
    logger.warn('Live class games count failed:', error instanceof Error ? error.message : String(error));
    return null;
  }
}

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
    // The test-account flag and the event log are independent reads: overlap them instead of
    // paying two round trips back to back on every dashboard load.
    const [isTest, { data, error }] = await Promise.all([
      profileIsTestAccount(userId),
      withTimeout(
        Promise.resolve(
          admin
            .from('subscription_events')
            .select('event_type, created_at, payload')
            .eq('user_id', userId),
        ),
        PENDING_CHECKOUT_LOOKUP_TIMEOUT_MS,
      ),
    ]);
    if (isTest) return NO_PENDING;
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
 * - 200: { has_pro, plan_access ('pro' | 'kept_free' | 'needs_card' | null, see teacherPlanRule.ts), tier, status, source, grant_expired, portal_url, current_period_end,
 *          cancel_at_period_end, trial_expires, trial_used, access_trial_expires, access_trial_ended,
 *          access_trial_waiting (never ran a class game: the 14 days start at the first one),
 *          pending_checkout, pending_checkout_mode ('trial'|'paid'|null),
 *          pending_checkout_started_at, checkout_abandon_reason,
 *          grant: { id, expires_at, days, note, welcomed, paid_year } | null }
 *   trial_expires is the ISO trial end while status is trialing, else null.
 *   trial_used is true once a Polar trial has started (no second free trial).
 * - 401: Unauthorized
 * - 503: The subscription could not be read (the client keeps its neutral state and retries)
 * - 500: Server error
 */
export async function GET(request: NextRequest) {
  try {
    // Mints a Polar billing-portal session and writes funnel rows, so a revoked session must not pass.
    const user = await getAuthedUser(request, { writes: true });
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscription = await checkTeacherSubscription(user.id);
    if (subscription.lookup_failed) {
      return NextResponse.json({ error: 'subscription_unavailable' }, { status: 503 });
    }
    const isGrant = subscription.source === 'admin_grant';
    const trialExpires = polarTrialExpires(subscription);
    const onPolarTrial = trialExpires !== null || (
      subscription.status === 'trialing' &&
      subscription.tier === 'pro' &&
      subscription.source !== 'admin_grant'
    );

    // Everything below depends only on the subscription row, not on each other, so start it all
    // at once. This route used to await them one by one (portal, grant, trial marker, funnel
    // write, access trial, class-game count, pending checkout) and its p50 was ~0.9s.

    // Portal only for a provider subscription. A granted teacher has no Polar
    // customer, so the call could only fail and log a warning on every load.
    // A past_due row keeps the portal after the in-app grace ends: updating the card is the
    // one fix, and a new checkout would start a second subscription.
    const portalUrlP = (async (): Promise<string | null> => {
      if (!canUseBillingPortal(subscription)) return null;
      try {
        return await getPolarClient().createCustomerPortalUrl(user.id);
      } catch (err) {
        logger.warn('Failed to fetch portal URL:', err);
        // Continue even if portal URL fetch fails
        return null;
      }
    })();

    // The grant record drives the one-time "you're on Pro" celebration and the
    // "gifted until" copy. Read with service-role: the teacher's own-row policy
    // exists, but this route may run on a bearer token where the request-scoped
    // client has no session.
    const grantP = (async () => {
      if (!isGrant) return null;
      const admin = createAdminClient();
      if (!admin) return null;
      const { data } = await admin
        .from('teacher_pro_grants')
        .select('id, expires_at, days, note, reason, welcomed_at')
        .eq('user_id', user.id)
        .is('revoked_at', null)
        .order('expires_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      const g = data as { id: string; expires_at: string; days: number; note: string | null; reason?: string | null; welcomed_at: string | null } | null;
      return g ? { id: g.id, expires_at: g.expires_at, days: g.days, note: g.note, welcomed: !!g.welcomed_at, paid_year: isYearGrantReason(g.reason) } : null;
    })();

    const trialUsedP = onPolarTrial ? Promise.resolve(true) : hasPolarTrialEvent(user.id);
    const recordActiveP = onPolarTrial ? recordTrialActive(user.id) : Promise.resolve();

    // The access trial and the class-game lookup chain (the second only matters once the
    // first finds a window), but that chain runs alongside everything else.
    // Free teachers only: Home holds the trial offer until their first real class game.
    const ranClassGameP: Promise<boolean | null> = subscription.has_pro ? Promise.resolve(null) : teacherRanClassGame(user.id);

    const accessP = (async () => {
      const accessTrialEnd = subscription.has_pro ? null : await accessTrialExpiryAny(user.id);
      const accessTrialLiveNow = accessTrialEnd !== null && Date.parse(accessTrialEnd) > Date.now();
      // Never ran a class game: their 14 days start at the first one, so the app says that
      // instead of a countdown or "your trial has ended". Checkout eligibility is unchanged.
      const accessTrialWaiting =
        accessTrialEnd !== null && !onPolarTrial
          ? isWaitingForFirstClassGame({ hasAccessWindow: true, ranClassGame: await ranClassGameP, onCardTrial: onPolarTrial })
          : false;
      return {
        accessTrialExpires: accessTrialLiveNow ? accessTrialEnd : null,
        // Known to have had (and finished) the free access trial: no second trial is offered.
        accessTrialEnded: accessTrialEnd !== null && !accessTrialLiveNow,
        accessTrialWaiting,
      };
    })();

    const pendingP = subscription.has_pro ? Promise.resolve(NO_PENDING) : resolvePendingCheckout(user.id);
    // Free plan's monthly class games, for the lobby meter and cap card. Unknown (null) shows nothing.
    const liveGamesP: Promise<number | null> = subscription.has_pro ? Promise.resolve(null) : liveGamesThisMonth(user.id);

    const planAccessP = teacherPlanAccess(user.id, subscription);

    const [portalUrl, grant, trialUsed, access, pending, ranClassGame, liveGamesUsed, planAccess] = await Promise.all([
      portalUrlP, grantP, trialUsedP, accessP, pendingP, ranClassGameP, liveGamesP, planAccessP, recordActiveP,
    ]);
    const { accessTrialExpires, accessTrialEnded, accessTrialWaiting } = access;

    return NextResponse.json({
      has_pro: subscription.has_pro,
      plan_access: planAccess,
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
      ran_class_game: ranClassGame,
      live_games_used_month: liveGamesUsed,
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
