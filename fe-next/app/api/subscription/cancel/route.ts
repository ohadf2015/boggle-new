import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkTeacherSubscription } from '@/lib/subscriptions';
import { getPolarClient } from '@/lib/polar';
import { createAdminClient } from '@/utils/supabase/admin';
import { buildProCancelRequestedEvent, captureProFunnelServerEvent } from '@/lib/education/proFunnelServer';
import logger from '@/utils/logger';

/**
 * POST /api/subscription/cancel
 *
 * One tap, no questions: stops the next charge. Pro (or the free trial) stays on until
 * its end date. The day-before email and the trial page land here; /resume undoes it.
 * The answer says when Pro ends, so the page never has to guess. Unlike buying, this also works
 * inside the Android app: the email's link may open there, and the way out must never be blocked.
 */
export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request, { writes: true });
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sub = await checkTeacherSubscription(user.id);
  if (sub.lookup_failed) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  if (!sub.has_pro || sub.source !== 'polar') {
    return NextResponse.json({ error: 'nothing_to_cancel' }, { status: 409 });
  }
  if (sub.cancel_at_period_end) {
    return NextResponse.json({ ok: true, already: true, ends_at: sub.current_period_end });
  }

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const { data, error: readError } = await admin
    .from('subscriptions')
    .select('lemon_squeezy_subscription_id')
    .eq('user_id', user.id)
    .single();
  const subscriptionId = data?.lemon_squeezy_subscription_id;
  if (readError || !subscriptionId) {
    logger.error('[Cancel] no provider id on a live plan', { userId: user.id, error: readError?.message });
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }

  try {
    await getPolarClient().cancelAtPeriodEnd(subscriptionId);
  } catch (err) {
    logger.error('[Cancel] Polar refused to cancel the subscription:', err);
    return NextResponse.json({ error: 'provider_error' }, { status: 502 });
  }

  // Polar has it; the webhook writes the same thing if this one fails.
  const { error } = await admin.from('subscriptions').update({ cancel_at_period_end: true }).eq('user_id', user.id);
  if (error) logger.warn('[Cancel] row update failed; the canceled webhook will set it:', error);
  try {
    captureProFunnelServerEvent(buildProCancelRequestedEvent(user.id, sub.status));
  } catch {
    /* analytics never blocks the cancel */
  }
  return NextResponse.json({ ok: true, ends_at: sub.current_period_end });
}
