import type { SupabaseClient } from '@supabase/supabase-js';
import { deleteUserWithRetry, type AdminAuth } from '@/lib/account/deleteAccountImpact';

export type EraseResult = { ok: true; scope: 'account' | 'class' } | { ok: false; notFound?: true; error: string };

/**
 * Permanently deletes one student's records for one class. A guest who is in no other class loses the
 * account too; the membership goes with it, so a failed account delete leaves the student listed for a retry.
 */
export async function eraseStudent(admin: SupabaseClient, classroomId: string, teacherId: string, studentId: string): Promise<EraseResult> {
  const { data, error } = await admin.rpc('erase_class_student', {
    p_classroom_id: classroomId,
    p_teacher_id: teacherId,
    p_student_id: studentId,
  });
  if (error) return { ok: false, error: error.message };
  if (data === 'class') return { ok: true, scope: 'class' };
  if (data !== 'account') return { ok: false, notFound: true, error: 'Student is not a member of this classroom' };
  const gone = await deleteUserWithRetry(admin as unknown as AdminAuth, studentId);
  return gone.ok ? { ok: true, scope: 'account' } : { ok: false, error: gone.error?.message ?? 'Could not delete the account' };
}

const AT_ONCE = 5;

/** Every student in the class. Stops the class delete if anyone is left, so nobody drops off the list half-deleted. */
export async function eraseClassStudents(admin: SupabaseClient, classroomId: string, teacherId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data, error } = await admin.from('classroom_memberships').select('student_id').eq('classroom_id', classroomId).neq('student_id', teacherId);
  if (error) return { ok: false, error: error.message };
  const ids = ((data ?? []) as { student_id: string }[]).map((m) => m.student_id);
  for (let i = 0; i < ids.length; i += AT_ONCE) {
    const done = await Promise.all(ids.slice(i, i + AT_ONCE).map((id) => eraseStudent(admin, classroomId, teacherId, id)));
    const failed = done.find((r) => !r.ok && !r.notFound);
    if (failed && !failed.ok) return { ok: false, error: failed.error };
  }
  return { ok: true };
}
