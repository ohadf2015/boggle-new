// Server-only: publicName pulls in the profanity filter.
import type { SupabaseClient } from '@supabase/supabase-js';
import { publicNameIssue, publicNameOrNull } from '@/lib/names/publicName';
import { socialRestriction, type Restriction } from '@/lib/moderation/restrictions';
import { shieldedIds } from './shielded';

type Db = Pick<SupabaseClient, 'from'>;

export interface ProfileRow {
  id: string;
  display_name: string | null;
  username: string | null;
  birth_year?: number | null;
}

export function publicNameOf(row: Pick<ProfileRow, 'display_name' | 'username'> | undefined): string | null {
  if (!row) return null;
  return publicNameOrNull(row.display_name) ?? publicNameOrNull(row.username);
}

export interface ContactFacts {
  sender: ProfileRow | undefined;
  target: ProfileRow | undefined;
  restriction: Restriction | null;
  blockedBy: 'sender' | 'target' | null;
  /** Either side is kept away from strangers. */
  shielded: boolean;
}

/** Everything that decides whether `senderId` may reach `targetId`. Null when any lookup failed. */
export async function loadContact(db: Db, senderId: string, targetId: string, now = new Date()): Promise<ContactFacts | null> {
  const pair = [senderId, targetId];
  const [profiles, blocks, students, consents, restricted] = await Promise.all([
    db.from('profiles').select('id, display_name, username, birth_year').in('id', pair),
    db
      .from('friends')
      .select('user_id')
      .eq('status', 'blocked')
      .or(`and(user_id.eq.${senderId},friend_id.eq.${targetId}),and(user_id.eq.${targetId},friend_id.eq.${senderId})`)
      .limit(2),
    db.from('classroom_memberships').select('student_id').in('student_id', pair).limit(20),
    db.from('parental_consents').select('user_id').in('user_id', pair).limit(2),
    socialRestriction(db, senderId, targetId, 'ping', now),
  ]);
  if (profiles.error || blocks.error || students.error || consents.error || restricted.error) return null;

  const rows = (profiles.data ?? []) as ProfileRow[];
  const blockers = ((blocks.data ?? []) as { user_id: string }[]).map((r) => r.user_id);
  const shielded = shieldedIds(
    {
      memberIds: ((students.data ?? []) as { student_id: string }[]).map((r) => r.student_id),
      consentIds: ((consents.data ?? []) as { user_id: string }[]).map((r) => r.user_id),
      birthYears: new Map(rows.map((r) => [r.id, r.birth_year])),
    },
    now,
  );
  return {
    sender: rows.find((r) => r.id === senderId),
    target: rows.find((r) => r.id === targetId),
    restriction: restricted.restriction,
    blockedBy: blockers.includes(senderId) ? 'sender' : blockers.length > 0 ? 'target' : null,
    shielded: shielded.has(senderId) || shielded.has(targetId),
  };
}

/**
 * What a hit on another player's tower may carry. `allowed: false` refuses it. `notify: false` lands it
 * without the sender's name or a notification, so a shielded player still has rivals to play against.
 */
export async function attackContact(
  db: Db,
  senderId: string,
  targetId: string,
): Promise<{ allowed: boolean; notify: boolean; name: string }> {
  const c = await loadContact(db, senderId, targetId);
  if (!c) throw new Error('contact lookup failed');
  const allowed = !c.blockedBy && (!c.restriction || c.restriction === 'muted');
  const notify = allowed && !c.restriction && !c.shielded;
  return { allowed, notify, name: (notify && attackerNameOf(c.sender)) || 'Rival' };
}

/** A generated name is fine here, unlike on a ping; a profane one is not. */
function attackerNameOf(row: ProfileRow | undefined): string | undefined {
  return [row?.display_name, row?.username]
    .map((name) => name?.trim())
    .find((name) => name && publicNameIssue(name) !== 'profane');
}

/** Accepted friends, or students of one class. */
async function connected(db: Db, a: string, b: string): Promise<boolean> {
  const [friends, seats] = await Promise.all([
    db.from('friends').select('user_id').eq('status', 'accepted').or(`and(user_id.eq.${a},friend_id.eq.${b}),and(user_id.eq.${b},friend_id.eq.${a})`).limit(1),
    db.from('classroom_memberships').select('student_id, classroom_id').in('student_id', [a, b]).limit(200),
  ]);
  if (friends.error || seats.error) return false;
  if (friends.data?.length) return true;
  const rows = (seats.data ?? []) as { student_id: string; classroom_id: string }[];
  const classesOfA = new Set(rows.filter((r) => r.student_id === a).map((r) => r.classroom_id));
  return rows.some((r) => r.student_id === b && classesOfA.has(r.classroom_id));
}

/** Whether a notification to `targetId` may carry `senderId`'s name. A shielded player is named only to, and hears only from, friends and classmates. */
export async function mayNotify(db: Db, senderId: string, targetId: string): Promise<boolean> {
  const c = await loadContact(db, senderId, targetId);
  if (!c || c.blockedBy) return false;
  return !c.shielded || connected(db, senderId, targetId);
}
