import { getSupabase } from './supabaseServer';

/** A played challenge is still an invite for this long. */
const INVITE_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * True when `actorId` already played a quick-play challenge sent by
 * `challengerId`. The share was the invite, so one tap on the results
 * screen may close the friendship without a second request from them.
 */
export async function actorAcceptedChallengeFrom(actorId: string, challengerId: string): Promise<boolean> {
  if (!actorId || !challengerId || actorId === challengerId) return false;
  const db = getSupabase();
  if (!db) return false;
  const since = new Date(Date.now() - INVITE_WINDOW_MS).toISOString();
  const { data, error } = await db
    .from('quick_play_challenges')
    .select('id')
    .eq('challenger_id', challengerId)
    .eq('accepted_by', actorId)
    .gte('created_at', since)
    .limit(1)
    .maybeSingle();
  if (error) return false;
  return typeof data?.id === 'string' && data.id.length > 0;
}
