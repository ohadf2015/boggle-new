import { deleteUserWithRetry, type AdminAuth } from '@/lib/account/deleteAccountImpact';
import { captureBackgroundError } from '@/utils/sentry';
import logger from '../utils/logger';
import { getSupabase } from './supabaseServer';

export const IDLE_GUEST_CLEANUP_CRON = '30 4 * * *';
export const PER_RUN = 500;
const AT_ONCE = 5;

/** Deletes guest accounts unused for 12 months. The rule lives in the database: idle_guest_accounts(). */
export async function runIdleGuestCleanup(): Promise<{ found: number; deleted: number }> {
  try {
    const admin = getSupabase();
    if (!admin) throw new Error('no service-role client');
    const { data, error } = await admin.rpc('idle_guest_accounts', { p_limit: PER_RUN });
    if (error || !data) throw new Error(error?.message ?? 'idle_guest_accounts returned nothing');

    const ids = (data as { user_id: string }[]).map((r) => r.user_id);
    const failures: string[] = [];
    for (let i = 0; i < ids.length; i += AT_ONCE) {
      const results = await Promise.all(ids.slice(i, i + AT_ONCE).map((id) => deleteUserWithRetry(admin as unknown as AdminAuth, id)));
      for (const r of results) if (!r.ok) failures.push(r.error?.message ?? 'unknown');
    }
    const deleted = ids.length - failures.length;
    logger.info('CRON', `Idle guest cleanup: ${ids.length} found, ${deleted} deleted`);
    if (failures.length) throw new Error(`${failures.length} of ${ids.length} idle guests not deleted: ${failures[0]}`);
    return { found: ids.length, deleted };
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    captureBackgroundError(error, { operation: 'idle_guest_cleanup', service: 'cron' });
    throw error;
  }
}
