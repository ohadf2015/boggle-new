import { NextResponse } from 'next/server';
import { requireTeacherPro } from '@/lib/education/pro/requireTeacherPro';

type ClassroomReader = {
  from: (table: 'classrooms') => {
    select: (cols: string) => {
      eq: (col: string, val: string) => {
        order: (col: string, opts: { ascending: boolean }) => {
          limit: (n: number) => PromiseLike<{ data: Array<{ id: string }> | null; error: unknown }>;
        };
      };
    };
  };
};

/**
 * Single-student parent links are free for ONE class: the teacher's oldest. Every other
 * class (and the bulk route) stays Teacher Pro. Null = allowed, otherwise the 402 to return.
 */
export async function requireParentReportAccess(
  sb: unknown,
  userId: string,
  classroomId: string,
): Promise<NextResponse | null> {
  const { data } = await (sb as ClassroomReader)
    .from('classrooms')
    .select('id')
    .eq('teacher_id', userId)
    .order('created_at', { ascending: true })
    .limit(1);
  if (data?.[0]?.id === classroomId) return null;
  return requireTeacherPro(userId);
}
