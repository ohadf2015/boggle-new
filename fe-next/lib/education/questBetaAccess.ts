import type { SupabaseClient } from '@supabase/supabase-js';

/** Daily quest sessions are an admin-only beta. Fails closed on a missing client, row or read error. */
export async function isQuestBetaUser(db: SupabaseClient | null, userId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const { data, error } = await db.from('profiles').select('is_admin').eq('id', userId).single();
    return !error && (data as { is_admin?: boolean } | null)?.is_admin === true;
  } catch {
    return false;
  }
}
