import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';

const LIVE_PROVIDER_STATUSES = new Set(['trialing', 'active', 'past_due']);

// Any new payment on a live Polar subscription would bill the teacher twice.
export async function liveProviderSubscription(userId: string): Promise<'live' | 'none' | 'error'> {
  const admin = createAdminClient();
  if (!admin) return 'none';
  try {
    const { data, error } = await admin.from('subscriptions').select('status,source').eq('user_id', userId).maybeSingle();
    if (error) return 'error';
    const row = data as { status?: string; source?: string | null } | null;
    if (!row || row.source === 'admin_grant') return 'none';
    return LIVE_PROVIDER_STATUSES.has(String(row.status)) ? 'live' : 'none';
  } catch (err) {
    logger.warn('Live subscription lookup failed:', err);
    return 'error';
  }
}
