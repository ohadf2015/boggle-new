import type { SupabaseClient } from '@supabase/supabase-js';
import { isPaidProviderSubscription, normalizeGrantEmail, proGrantExpiry, resolveProEntitlement } from '@/lib/education/proGrant';
import { applyGrantToUser, revokeProGrant } from '@/lib/education/proGrantServer';
import { TEACHER_PRO_YEAR_DAYS, yearGrantReason } from './yearPlan';

interface YearGrantRow {
  id: string;
  user_id: string | null;
  expires_at: string;
  applied_at: string | null;
  revoked_at: string | null;
}

export interface FulfilYearResult {
  /** `conflict`: a monthly subscription is live, so the year is recorded but not applied. */
  result: 'granted' | 'already' | 'conflict';
  expiresAt: string;
}

async function findYearGrant(admin: SupabaseClient, orderId: string): Promise<YearGrantRow | null> {
  const { data, error } = await admin
    .from('teacher_pro_grants')
    .select('id, user_id, expires_at, applied_at, revoked_at')
    .eq('reason', yearGrantReason(orderId))
    .maybeSingle();
  if (error) throw new Error(`year grant read failed: ${error.message}`);
  return data as YearGrantRow | null;
}

/**
 * Turns one paid year order into 365 days of Pro. Throws on any failed write so Polar
 * redelivers; the unique index on `reason` keeps a redelivery from adding a second year.
 */
export async function fulfilYearOrder(
  { userId, orderId, email, selfPaid = true, nowMs = Date.now() }: { userId: string; orderId: string; email: string; selfPaid?: boolean; nowMs?: number },
  admin: SupabaseClient,
): Promise<FulfilYearResult> {
  const { data: sub, error: subError } = await admin
    .from('subscriptions')
    .select('tier, status, source, current_period_end, provider_event_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (subError) throw new Error(`subscription read failed: ${subError.message}`);

  let grant = await findYearGrant(admin, orderId);
  if (!grant) {
    const now = resolveProEntitlement(sub, nowMs);
    const runsUntil = now.hasPro && now.source === 'admin_grant' && now.periodEnd ? Date.parse(now.periodEnd) : nowMs;
    const { error } = await admin.from('teacher_pro_grants').insert({
      email: normalizeGrantEmail(email) ?? email,
      user_id: userId,
      granted_by: null,
      days: TEACHER_PRO_YEAR_DAYS,
      reason: yearGrantReason(orderId),
      starts_at: new Date(nowMs).toISOString(),
      expires_at: proGrantExpiry(runsUntil, TEACHER_PRO_YEAR_DAYS),
      // The buyer is welcomed on return from checkout; the gift welcome is for a teacher whose school paid.
      ...(selfPaid ? { welcomed_at: new Date(nowMs).toISOString() } : {}),
    });
    if (error && error.code !== '23505') throw new Error(`year grant insert failed: ${error.message}`);
    grant = await findYearGrant(admin, orderId);
    if (!grant) throw new Error('year grant missing after insert');
  }

  const expiresAt = grant.expires_at;
  if (grant.applied_at || grant.revoked_at) return { result: 'already', expiresAt };
  if (isPaidProviderSubscription(sub)) return { result: 'conflict', expiresAt };

  const applied = await applyGrantToUser(admin, { grantId: grant.id, userId, expiresAt });
  if (applied.error) throw new Error(applied.error);
  const { error: stampError } = await admin
    .from('teacher_pro_grants')
    .update({ applied_at: new Date(nowMs).toISOString() })
    .eq('id', grant.id);
  if (stampError) throw new Error(`year grant stamp failed: ${stampError.message}`);
  return { result: 'granted', expiresAt };
}

/** Ends the year a refunded order bought. Time left on an earlier grant comes back. False when no year matches. */
export async function refundYearOrder(orderId: string, admin: SupabaseClient, nowMs: number = Date.now()): Promise<boolean> {
  const grant = await findYearGrant(admin, orderId);
  if (!grant) return false;
  const revoked = await revokeProGrant({ grantId: grant.id, revokedBy: null, nowMs }, { admin });
  if (!revoked.ok) throw new Error(revoked.error);
  if (!grant.user_id) return true;

  const { data: sub, error: subError } = await admin
    .from('subscriptions').select('tier').eq('user_id', grant.user_id).maybeSingle();
  if (subError) throw new Error(`subscription read failed: ${subError.message}`);
  if ((sub as { tier?: string } | null)?.tier === 'pro') return true;

  const { data: left, error } = await admin
    .from('teacher_pro_grants')
    .select('id, expires_at')
    .eq('user_id', grant.user_id)
    .is('revoked_at', null)
    .not('applied_at', 'is', null)
    .gt('expires_at', new Date(nowMs).toISOString())
    .order('expires_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`earlier grant read failed: ${error.message}`);
  const earlier = left as { id: string; expires_at: string } | null;
  if (earlier) {
    const back = await applyGrantToUser(admin, { grantId: earlier.id, userId: grant.user_id, expiresAt: earlier.expires_at });
    if (back.error) throw new Error(back.error);
  }
  return true;
}
