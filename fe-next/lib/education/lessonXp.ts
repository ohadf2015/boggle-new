import type { SupabaseClient } from '@supabase/supabase-js';
import { payDailyXp } from '@/lib/economy/dailyXp';
import { canStudentPracticeLesson } from './lessonAccess';

async function isPublicLesson(admin: SupabaseClient, lessonId: string): Promise<boolean> {
  const { data, error } = await admin.from('vocabulary_lessons').select('is_public').eq('id', lessonId).maybeSingle();
  // A failed check pays: the session was opened on this lesson, and the round is already saved.
  return Boolean(error) || data?.is_public === true;
}

/**
 * Adds a finished round to the student's progress on the lesson. A round past the daily
 * cap still counts as a session, and a lesson the student cannot open records nothing.
 */
export async function awardLessonXp(
  admin: SupabaseClient | null,
  { studentId, lessonId, xp, started }: { studentId: string; lessonId: string; xp: number; started: boolean },
): Promise<{ error: unknown }> {
  if (!admin) return { error: new Error('service-role client unavailable') };
  const allowed =
    started || (await isPublicLesson(admin, lessonId)) || (await canStudentPracticeLesson(admin, studentId, lessonId));
  if (!allowed) return { error: null };
  let error: unknown = new Error('lesson XP not sent');
  await payDailyXp({ userId: studentId, kind: 'lesson', account: `lesson:${lessonId}`, amount: xp }, async (amount) => {
    ({ error } = await admin.rpc('award_education_xp', { p_student_id: studentId, p_xp_amount: amount, p_lesson_id: lessonId }));
    return error ? null : true;
  });
  return { error };
}
