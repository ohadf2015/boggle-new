/**
 * Spots a player flooding others with friend requests or reports and tells the admins.
 * It only flags: an admin decides on /admin/players/<id>.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import logger from '@/backend/utils/logger';
import { notifyAdmins } from '@/lib/admin/adminNotifications';
import { restrictionFrom, type ModerationRow } from './restrictions';

const MINUTE_MS = 60_000;

/** Over the 90 days to 2026-12-16 the busiest ordinary player reached 4 requests in 10 minutes and 1 report in a week. */
export const ABUSE_RULES = {
  friend_requests: { limit: 10, windowMs: 10 * MINUTE_MS, text: (n: number) => `${n} friend requests in 10 minutes` },
  reports: { limit: 4, windowMs: 7 * 24 * 60 * MINUTE_MS, text: (n: number) => `${n} reports on other players in 7 days` },
} as const;
export type AbuseRule = keyof typeof ABUSE_RULES;

type Db = Pick<SupabaseClient, 'from'>;

/** True when admins were told. Never throws, so callers can fire and forget. */
export async function flagSocialAbuse(db: Db | null, userId: string, rule: AbuseRule, now = new Date()): Promise<boolean> {
  if (!db) return false;
  try {
    const { limit, windowMs, text } = ABUSE_RULES[rule];
    const since = new Date(now.getTime() - windowMs).toISOString();
    const { count, error } =
      rule === 'friend_requests'
        ? await db.from('friends').select('id', { count: 'exact', head: true }).eq('user_id', userId).in('status', ['pending', 'accepted']).gte('created_at', since)
        : await db.from('user_reports').select('id', { count: 'exact', head: true }).eq('reporter_id', userId).gte('created_at', since);
    if (error) throw new Error(error.message);
    if ((count ?? 0) < limit) return false;

    const [actions, profile] = await Promise.all([
      db.from('moderation_actions').select('*').eq('target_player_id', userId).eq('is_active', true),
      db.from('profiles').select('display_name, username').eq('id', userId).maybeSingle(),
    ]);
    if (restrictionFrom((actions.data ?? []) as ModerationRow[], '', 'friend_request', now) === 'suspended') return false;

    const p = profile.data as { display_name: string | null; username: string | null } | null;
    return await notifyAdmins({
      kind: 'social_abuse',
      severity: 'high',
      title: `Possible social abuse: ${p?.display_name || p?.username || userId.slice(0, 8)}`,
      body: text(count ?? 0),
      link: `/admin/players/${userId}`,
      dedupeKey: `social_abuse:${rule}:${userId}:${now.toISOString().slice(0, 10)}`,
    });
  } catch (err) {
    logger.warn('MODERATION', `Social abuse check failed for ${rule}: ${err instanceof Error ? err.message : String(err)}`);
    return false;
  }
}
