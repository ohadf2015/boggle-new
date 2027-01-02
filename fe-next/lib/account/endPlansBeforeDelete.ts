/**
 * Ends a customer's Polar subscriptions before the account is deleted.
 *
 * Fails closed: throws unless Polar confirms that nothing can be charged any
 * more, and the caller then deletes nothing. Deleting first and retrying later
 * is not safe here: our only record of the subscription goes with the account,
 * and without an account the customer cannot open the billing page either.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { CHECKOUT_STARTED_EVENT } from '@/lib/education/abandonedCheckout';
import { getPolarClient, getProProductId, PolarApiError, type PolarClient } from '@/lib/polar';

type Db = Pick<SupabaseClient, 'from'>;

/** subscription_events types that mean Polar may know this person. */
const BILLING_EVENTS = [
  CHECKOUT_STARTED_EVENT,
  ...['created', 'updated', 'completed'].map((e) => `checkout.${e}`),
  ...['created', 'paid', 'refunded'].map((e) => `order.${e}`),
  ...['created', 'active', 'updated', 'uncanceled', 'resumed', 'cycled', 'paused', 'past_due', 'canceled', 'revoked'].map(
    (e) => `subscription.${e}`,
  ),
];

/** Polar statuses that can never be charged again. Any other, known or new, is ended. */
const ENDED_STATUSES = new Set(['canceled', 'incomplete_expired']);

const LIST_TIMEOUT_MS = 8_000;
/** Polar ids are UUIDs; an id from the provider before Polar means nothing to Polar. */
const POLAR_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

interface PolarSubscription {
  id?: unknown;
  status?: unknown;
  product_id?: unknown;
  metadata?: { user_id?: unknown } | null;
  customer?: { external_id?: unknown } | null;
}

/**
 * Most accounts never opened a checkout: Polar is not asked about them, so an
 * outage there cannot hold up their deletion. Unreadable rows count as history.
 */
async function billingHistory(db: Db, userId: string): Promise<{ any: boolean; storedId: string | null }> {
  const [row, events] = await Promise.all([
    db.from('subscriptions').select('lemon_squeezy_subscription_id, source').eq('user_id', userId).maybeSingle(),
    db.from('subscription_events').select('id').eq('user_id', userId).in('event_type', BILLING_EVENTS).limit(1),
  ]);
  const sub = row.data as { lemon_squeezy_subscription_id?: string | null; source?: string | null } | null;
  const storedId = sub?.lemon_squeezy_subscription_id || null;
  const paidRow = sub !== null && (storedId !== null || sub.source !== 'admin_grant');
  return { any: Boolean(row.error || events.error) || paidRow || (events.data ?? []).length > 0, storedId };
}

/** Both Polar lookups, because a customer may sit in Polar under an id that is not ours. */
async function listCustomerSubscriptions(polar: PolarClient, userId: string): Promise<PolarSubscription[]> {
  const list = async (filter: { externalCustomerId?: string; metadataUserId?: string }, active: boolean) => {
    const { items } = await polar.listSubscriptions({ ...filter, active, signal: AbortSignal.timeout(LIST_TIMEOUT_MS) });
    const rows = items as PolarSubscription[];
    // An ignored filter would list other customers and could miss this one.
    const matches = (s: PolarSubscription) =>
      (filter.metadataUserId ? s.metadata?.user_id : s.customer?.external_id) === userId;
    if (!rows.every(matches)) throw new Error('Polar listed subscriptions of another customer');
    return rows;
  };
  const pages = await Promise.all(
    [true, false].flatMap((active) => [
      list({ externalCustomerId: userId }, active),
      list({ metadataUserId: userId }, active),
    ]),
  );
  return pages.flat();
}

/** True when this call ended it, false when it was already over. Anything unclear throws. */
async function endSubscription(polar: PolarClient, id: string): Promise<boolean> {
  try {
    await polar.revokeSubscription(id);
    return true;
  } catch (err) {
    if (err instanceof PolarApiError) {
      if (err.status === 404) return false;
      // A 403 without this name is a key that may not do it, and the plan is still live.
      if (err.status === 403 && err.body.includes('AlreadyCanceledSubscription')) return false;
    }
    throw err;
  }
}

/** Resolves with the number of plans ended now; throws when a plan may still be live. */
export async function endPlansBeforeDelete(db: Db, userId: string): Promise<number> {
  const history = await billingHistory(db, userId);
  if (!history.any) return 0;

  const polar = getPolarClient();
  const listed = await listCustomerSubscriptions(polar, userId);
  // The Polar organisation also sells other products; those are not part of this account.
  const ours = listed.filter((s) => s.metadata?.user_id === userId || s.product_id === getProProductId());
  const live = new Set(ours.filter((s) => !ENDED_STATUSES.has(String(s.status))).map((s) => String(s.id)));
  const { storedId } = history;
  if (storedId && POLAR_ID.test(storedId) && !listed.some((s) => s.id === storedId)) live.add(storedId);

  // Settled, not all: one failure must not leave the other plan running.
  const results = await Promise.allSettled([...live].map((id) => endSubscription(polar, id)));
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) throw failed.reason;
  return results.filter((r) => r.status === 'fulfilled' && r.value).length;
}
