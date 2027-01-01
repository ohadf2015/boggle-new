import type { SupabaseClient } from '@supabase/supabase-js';

/** The ids among `playerIds` that signed-out visitors do not see: class students and anyone with a parental consent. */
export async function hiddenFromSignedOut(db: Pick<SupabaseClient, 'from'>, playerIds: string[]): Promise<Set<string>> {
  if (playerIds.length === 0) return new Set();
  const [students, consents] = await Promise.all([
    db.from('classroom_memberships').select('student_id').in('student_id', playerIds),
    db.from('parental_consents').select('user_id').in('user_id', playerIds),
  ]);
  if (students.error || consents.error) throw new Error('signed-out scope lookup failed');
  return new Set([
    ...(students.data ?? []).map((r) => String(r.student_id)),
    ...(consents.data ?? []).map((r) => String(r.user_id)),
  ]);
}
