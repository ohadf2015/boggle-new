import logger from '../utils/logger.js';

export type LiveGameRefusal = 'needs_card' | 'monthly_cap';

/**
 * Whether a teacher may open a NEW live room: a new teacher needs the card trial first, and a
 * teacher on the kept free plan has a monthly cap on class games.
 *
 * Fails OPEN: a failed plan or count read must never wall a teacher in front of a class.
 * Lazy imports, like classroomPressureHandler's Pro lookup: these pull Next-only modules the
 * Express bundle should not load at boot. No database configured (tests, local) means no cap.
 */
export async function liveGameRefusal(teacherId: string, nowMs: number = Date.now()): Promise<LiveGameRefusal | null> {
  try {
    const { createAdminClient } = await import('@/utils/supabase/admin');
    const admin = createAdminClient();
    if (!admin) return null;
    const [{ checkTeacherSubscription }, { teacherPlanAccess }, cap] = await Promise.all([
      import('@/lib/subscriptions'),
      import('@/lib/education/teacherPlanAccessServer'),
      import('@/lib/education/liveGameCap'),
    ]);
    const access = await teacherPlanAccess(teacherId, await checkTeacherSubscription(teacherId));
    if (access === 'needs_card') return 'needs_card';
    if (access !== 'kept_free') return null;
    const used = await cap.countClassGamesThisMonth(admin, teacherId, nowMs);
    return cap.liveGameCapRefuses({ proAccess: false, used }) ? 'monthly_cap' : null;
  } catch (error) {
    logger.error('CLASSROOM_GAME', `Live game plan lookup failed, letting the room open: ${error}`);
    return null;
  }
}
