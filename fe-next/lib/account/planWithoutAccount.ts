/** Plans that Polar still knows although their account has been deleted. */
import type { SupabaseClient } from '@supabase/supabase-js';
import { notifyAdmins } from '@/lib/admin/adminNotifications';
import { planWithoutAccountNotice } from '@/lib/admin/adminEvents';
import { isUserNotFoundError } from './deleteAccountImpact';

interface PolarObject {
  id?: unknown;
  status?: unknown;
  subscription_id?: unknown;
  metadata?: { user_id?: unknown } | null;
  customer?: { external_id?: unknown } | null;
}

/** A write for a user id that is no longer in auth.users (foreign key violation). */
export function isMissingAccountError(error: unknown): boolean {
  const e = error as { code?: unknown; message?: unknown } | null;
  return e?.code === '23503' && String(e.message ?? '').includes('user_id');
}

/**
 * A webhook event for a deleted account. Resending it cannot help, so it is
 * accepted. An ended plan is the expected echo of the deletion; any other
 * event means somebody may still be charged, and an admin has to look.
 */
export async function handleEventWithoutAccount(eventType: string, data: PolarObject): Promise<{ subscriptionId: string }> {
  const isSubscription = eventType.startsWith('subscription.');
  const subscriptionId = String((isSubscription ? data.id : data.subscription_id) ?? data.id ?? '');
  const ended = eventType === 'subscription.revoked' || (isSubscription && data.status === 'canceled');
  if (!ended) {
    console.error(`[Polar] ${eventType} for an account that no longer exists`, { subscriptionId });
    await notifyAdmins(planWithoutAccountNotice({ subscriptionId }));
  }
  return { subscriptionId };
}

/** The lookup throws on anything else, which would end the check for everyone. */
const USER_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const LIVE_STATUSES = new Set(['active', 'trialing', 'past_due', 'paused']);

/**
 * Live plans whose account is confirmed gone, for the daily Polar poll: catches
 * accounts removed by hand in the database. Only reports. Ending plans from here
 * would hit every customer if the job ever ran against the wrong database.
 */
export async function findPlansWithoutAccount(
  subs: PolarObject[],
  admin: Pick<SupabaseClient, 'auth'>,
): Promise<string[]> {
  const gone: string[] = [];
  for (const sub of subs) {
    const userId = sub.metadata?.user_id ?? sub.customer?.external_id;
    if (!LIVE_STATUSES.has(String(sub.status)) || typeof userId !== 'string' || !USER_ID.test(userId)) continue;
    const { error } = await admin.auth.admin.getUserById(userId);
    if (error && isUserNotFoundError(error)) gone.push(String(sub.id));
  }
  return gone;
}
