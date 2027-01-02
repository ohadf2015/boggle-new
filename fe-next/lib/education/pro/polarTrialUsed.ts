import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';
import { TEACHER_TRIAL_ACTIVE_EVENT, TEACHER_TRIAL_STARTED_EVENT } from '@/lib/education/teacherTrialFunnel';
import { fetchInChunks, type Result } from './fetchAll';

/** Steps written only while a Polar trial is running. A paywall view also has "trial" in its name, so no wildcard. */
const TRIAL_RAN_STEPS = [TEACHER_TRIAL_STARTED_EVENT, TEACHER_TRIAL_ACTIVE_EVENT];

/**
 * True once a Polar trial of this teacher began. The one answer behind both the offer on
 * the page (`trial_used`) and the checkout, so they cannot disagree.
 *
 * Opening a trial checkout is not a trial: checkout.* rows from before 2027-01 say
 * `trial: true` even when nobody finished, and do not say how the checkout ended, so they
 * never count. A finished checkout also wrote a `teacher_trial_started` row, which does.
 * A lookup failure is "not used", so a first trial never turns into a charge.
 */
export async function polarTrialUsed(userId: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;
  const events = () => admin.from('subscription_events').select('id').eq('user_id', userId);
  try {
    const found = await Promise.all([
      events().contains('payload', { trial: true }).not('event_type', 'like', 'checkout.%').limit(1),
      events().in('event_type', TRIAL_RAN_STEPS).limit(1),
    ]);
    return found.some(({ data, error }) => !error && Array.isArray(data) && data.length > 0);
  } catch (err) {
    logger.warn('Polar trial lookup failed:', err);
    return false;
  }
}

/** The same rule for a log row a batch job already holds. */
export function showsTrialBegan(row: { event_type: string; payload: unknown }): boolean {
  if (TRIAL_RAN_STEPS.includes(row.event_type)) return true;
  const marked = !!row.payload && typeof row.payload === 'object' && (row.payload as { trial?: unknown }).trial === true;
  return marked && !row.event_type.startsWith('checkout.');
}

/** The same rule for many teachers at once: two reads per 100 teachers, never one per teacher. */
export async function fetchTrialBeganRows(
  sb: Pick<SupabaseClient, 'from'>,
  userIds: string[],
): Promise<Result<{ user_id: string }>> {
  const read = (where: Parameters<typeof fetchInChunks>[5]) =>
    fetchInChunks<{ user_id: string }>(sb, 'subscription_events', 'id, user_id', 'user_id', userIds, where);
  const [marked, steps] = await Promise.all([
    read([
      { op: 'contains', column: 'payload', value: { trial: true } },
      { op: 'notLike', column: 'event_type', value: 'checkout.%' },
    ]),
    read([{ op: 'in', column: 'event_type', value: TRIAL_RAN_STEPS }]),
  ]);
  return { data: [...marked.data, ...steps.data], error: marked.error ?? steps.error };
}
