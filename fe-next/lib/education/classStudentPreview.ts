import type { SupabaseClient } from '@supabase/supabase-js';

export const CLASS_PREVIEW_LIMIT = 4;
export const CLASS_PREVIEW_MAX_CLASSES = 12;
// ponytail: one row budget for all classes, trimmed per class client-side; a per-class LATERAL RPC if classes outgrow it.
export const CLASS_PREVIEW_MAX_ROWS = 600;

/** First few student ids per class, for the avatar stack on the teacher home list. Throws on error; nothing waits on it, so a slow read still fills the stack when it lands. */
export async function fetchClassStudentPreview(
  client: Pick<SupabaseClient, 'from'>,
  classroomIds: readonly string[],
): Promise<Record<string, string[]>> {
  const ids = classroomIds.slice(0, CLASS_PREVIEW_MAX_CLASSES);
  const read = client
    .from('classroom_memberships')
    .select('classroom_id, student_id')
    .eq('is_rehearsal', false)
    .in('classroom_id', ids)
    .order('joined_at', { ascending: true })
    .limit(CLASS_PREVIEW_MAX_ROWS);
  const { data, error } = await read;
  if (error) throw new Error(error.message);
  const out: Record<string, string[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const row of (data ?? []) as { classroom_id: string; student_id: string }[]) {
    const list = out[row.classroom_id];
    if (list && list.length < CLASS_PREVIEW_LIMIT) list.push(row.student_id);
  }
  return out;
}
