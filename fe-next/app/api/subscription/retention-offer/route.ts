import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkTeacherSubscription, logSubscriptionEvent } from '@/lib/subscriptions';
import { notifyAdmins } from '@/lib/admin/adminNotifications';
import { retentionRequestNotice } from '@/lib/admin/adminEvents';
import { getPolarClient } from '@/lib/polar';
import { createAdminClient } from '@/utils/supabase/admin';
import { isNativeAppUserAgent } from '@/lib/native/nativeHandoff';
import { buildTeacherProRetentionOfferEvent, captureProFunnelServerEvent } from '@/lib/education/proFunnelServer';
import logger from '@/utils/logger';
import { addMonthsUtc, type RetentionOfferKind } from '@/lib/education/teacherCancelRetention';

/**
 * POST /api/subscription/retention-offer  { offer: 'pause' | 'discount' }
 *
 * The one-click actions behind the pre-cancel interstitial a Teacher Pro
 * teacher sees on the manage/cancel path. Both are applied to the EXISTING
 * Polar subscription — never a new checkout.
 *
 * - `pause` on a TRIAL is a live Polar call: trial_end moves out one month, so
 *   nothing is charged until then (same helper the first-game trial restart uses).
 * - `pause` on an ACTIVE plan and every `discount` have no live call in the
 *   current billing client yet (Polar needs a pause primitive / a configured
 *   discount object applied via PATCH — see PR). Those are RECORDED only:
 *   the acceptance is logged to subscription_events and sent to the admins, who
 *   apply it by hand; the dialog says nothing on the bill has changed yet.
 * - A trial is paused at most once per subscription.
 *
 * Read-only on plans/prices: no checkout, no product or price change.
 */
function emitOffer(userId: string, args: { offer: RetentionOfferKind; status: string; applied: 'pause' | 'recorded' }): void {
  try {
    captureProFunnelServerEvent(buildTeacherProRetentionOfferEvent(userId, args));
  } catch {
    /* analytics never blocks the offer */
  }
}

const RETENTION_EVENT = 'retention_offer_applied';

export async function POST(request: NextRequest) {
  if (isNativeAppUserAgent(request.headers.get('user-agent'))) {
    return NextResponse.json({ error: 'not_in_app' }, { status: 403 });
  }
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let offer: unknown;
  try {
    offer = (await request.json())?.offer;
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  if (offer !== 'pause' && offer !== 'discount') {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const sub = await checkTeacherSubscription(user.id);
  const live = sub.status === 'trialing' || sub.status === 'active';
  if (!sub.has_pro || sub.source !== 'polar' || !live) {
    return NextResponse.json({ error: 'no_live_pro_subscription' }, { status: 409 });
  }

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const { data } = await admin
    .from('subscriptions')
    .select('lemon_squeezy_subscription_id, status, current_period_end')
    .eq('user_id', user.id)
    .single();
  const subscriptionId = data?.lemon_squeezy_subscription_id;
  if (!subscriptionId) return NextResponse.json({ error: 'no_live_pro_subscription' }, { status: 409 });
  const status = (data?.status as string | undefined) ?? sub.status;

  if (offer === 'pause' && status === 'trialing') {
    const { data: prior, error: priorError } = await admin
      .from('subscription_events')
      .select('id')
      .eq('user_id', user.id)
      .eq('event_type', RETENTION_EVENT)
      .eq('subscription_id', subscriptionId)
      .limit(1);
    if (priorError) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
    if ((prior ?? []).length > 0) return NextResponse.json({ error: 'already_paused' }, { status: 409 });
    const base =
      typeof data?.current_period_end === 'string' && data.current_period_end
        ? data.current_period_end
        : new Date().toISOString();
    const trialEnd = addMonthsUtc(base, 1);
    try {
      await getPolarClient().setTrialEnd(subscriptionId, trialEnd);
    } catch (err) {
      logger.error('[RetentionOffer] Polar refused to move the trial end:', err);
      return NextResponse.json({ error: 'provider_error' }, { status: 502 });
    }
    await logSubscriptionEvent({
      userId: user.id,
      eventType: RETENTION_EVENT,
      subscriptionId,
      payload: { offer, applied: 'pause', status, trial_end: trialEnd },
    });
    emitOffer(user.id, { offer, status, applied: 'pause' });
    return NextResponse.json({ ok: true, applied: 'pause', trial_end: trialEnd });
  }

  await logSubscriptionEvent({
    userId: user.id,
    eventType: RETENTION_EVENT,
    subscriptionId,
    payload: { offer, applied: 'recorded', status },
  });
  try {
    await notifyAdmins(retentionRequestNotice({ offer, status, email: user.email ?? null, subscriptionId }));
  } catch (err) {
    logger.error('[RetentionOffer] admin notification threw:', err);
  }
  emitOffer(user.id, { offer, status, applied: 'recorded' });
  logger.log(`[RetentionOffer] ${offer} offer for ${user.id} (status ${status}) recorded — no live provider call wired yet`);
  return NextResponse.json({ ok: true, applied: 'recorded' });
}
