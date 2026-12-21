import logger from '../utils/logger.js';

/**
 * Free plan cap on live class games, checked when a teacher opens a NEW live room.
 *
 * Fails OPEN: a failed plan or count read must never wall a teacher in front of a class.
 * Lazy imports, like classroomPressureHandler's Pro lookup: these pull Next-only modules the
 * Express bundle should not load at boot. No database configured (tests, local) means no cap.
 */
export async function liveGameCapBlocked(teacherId: string, nowMs: number = Date.now()): Promise<boolean> {
  try {
    const { createAdminClient } = await import('@/utils/supabase/admin');
    const admin = createAdminClient();
    if (!admin) return false;
    const [{ checkTeacherSubscription }, { teacherHasProAccess }, cap] = await Promise.all([
      import('@/lib/subscriptions'),
      import('@/lib/education/accessTrialServer'),
      import('@/lib/education/liveGameCap'),
    ]);
    const proAccess = await teacherHasProAccess(teacherId, await checkTeacherSubscription(teacherId));
    if (proAccess !== false) return false;
    const used = await cap.countClassGamesThisMonth(admin, teacherId, nowMs);
    return cap.liveGameCapRefuses({ proAccess, used });
  } catch (error) {
    logger.error('CLASSROOM_GAME', `Live game cap lookup failed, letting the room open: ${error}`);
    return false;
  }
}
