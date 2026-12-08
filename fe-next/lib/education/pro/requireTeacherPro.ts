import { NextResponse } from 'next/server';
import { checkTeacherSubscription } from '@/lib/subscriptions';
import { teacherHasProAccess } from '@/lib/education/accessTrialServer';

/** Null when the teacher has paid Pro or a live access trial; else the 402, or 503 when it could not be read. */
export async function requireTeacherPro(userId: string): Promise<NextResponse | null> {
  const subscription = await checkTeacherSubscription(userId);
  const access = await teacherHasProAccess(userId, subscription);
  if (access) return null;
  if (access === null) return NextResponse.json({ ok: false, error: 'entitlement_unavailable' }, { status: 503 });
  return NextResponse.json({ ok: false, error: 'Teacher Pro required' }, { status: 402 });
}
