/**
 * Admin restrictions on a player's social sends (pings, messages, friend asks, challenges, gifts).
 * Rows live in public.moderation_actions, written by the admin reports page.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export type SocialKind = 'ping' | 'message' | 'friend_request' | 'challenge' | 'gift';
export type Restriction = 'suspended' | 'muted' | 'contact_blocked';

export interface ModerationRow {
  action_type: string;
  expires_at: string | null;
  other_player_id: string | null;
}

const RESTRICTING = ['ban', 'suspend', 'mute_pings', 'contact_block'];

const live = (r: ModerationRow, now: Date) => !r.expires_at || new Date(r.expires_at).getTime() > now.getTime();

/** What stops `sender` from sending `kind` to `targetId`, given the sender's active actions. */
export function restrictionFrom(rows: ModerationRow[], targetId: string, kind: SocialKind, now = new Date()): Restriction | null {
  const active = rows.filter((r) => live(r, now));
  if (active.some((r) => r.action_type === 'ban' || r.action_type === 'suspend')) return 'suspended';
  if (kind === 'ping' && active.some((r) => r.action_type === 'mute_pings')) return 'muted';
  if (active.some((r) => r.action_type === 'contact_block' && r.other_player_id === targetId)) return 'contact_blocked';
  return null;
}

/** Never throws. `error` is true when the lookup failed; callers decide whether to refuse. */
export async function socialRestriction(
  db: Pick<SupabaseClient, 'from'>,
  senderId: string,
  targetId: string,
  kind: SocialKind,
  now = new Date(),
): Promise<{ restriction: Restriction | null; error: boolean }> {
  try {
    const { data, error } = await db
      .from('moderation_actions')
      // '*' so a deploy that lands before the migration adds other_player_id still reads (it is undefined then).
      .select('*')
      .eq('target_player_id', senderId)
      .eq('is_active', true)
      .in('action_type', RESTRICTING);
    if (error) return { restriction: null, error: true };
    return { restriction: restrictionFrom((data ?? []) as ModerationRow[], targetId, kind, now), error: false };
  } catch {
    return { restriction: null, error: true };
  }
}
