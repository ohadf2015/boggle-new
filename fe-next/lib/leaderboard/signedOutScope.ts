import type { SupabaseClient } from '@supabase/supabase-js';

/** Ids travel in the URL, so one lookup takes a limited number of them. */
const IDS_PER_LOOKUP = 100;

/** The ids among `playerIds` that signed-out visitors do not see, as in the public_profiles view. Throws when a lookup fails. */
export async function hiddenFromSignedOut(db: Pick<SupabaseClient, 'from'>, playerIds: string[]): Promise<Set<string>> {
  const hidden = new Set<string>();
  const ids = [...new Set(playerIds)];
  const chunks = Array.from({ length: Math.ceil(ids.length / IDS_PER_LOOKUP) }, (_, i) => ids.slice(i * IDS_PER_LOOKUP, (i + 1) * IDS_PER_LOOKUP));
  await Promise.all(chunks.map(async (chunk) => {
    const [students, consents] = await Promise.all([
      db.from('classroom_memberships').select('student_id').in('student_id', chunk),
      db.from('parental_consents').select('user_id').in('user_id', chunk),
    ]);
    if (students.error || consents.error) throw new Error('signed-out scope lookup failed');
    for (const r of students.data ?? []) hidden.add(String(r.student_id));
    for (const r of consents.data ?? []) hidden.add(String(r.user_id));
  }));
  return hidden;
}

/** The rows a signed-out visitor may see, in the same order. Callers number them afterwards. */
export async function listedWhenSignedOut<T>(
  db: Pick<SupabaseClient, 'from'>,
  rows: T[],
  playerIdOf: (row: T) => string | null | undefined,
): Promise<T[]> {
  const hidden = await hiddenFromSignedOut(db, rows.map(playerIdOf).filter((id): id is string => !!id));
  return hidden.size === 0 ? rows : rows.filter((r) => !hidden.has(playerIdOf(r) ?? ''));
}
