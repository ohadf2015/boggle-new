import { FREE_TIER_LIMITS } from './freeTierLimits';

/**
 * A live lesson is never where the free roster cap refuses a student.
 *
 * 2026-11-30, Korea "Music Club": the roster reached 50 on its third lesson and 29
 * students standing in the room were told the class was full. The teacher made a
 * new class mid-lesson and ran it with 12. Every roster row was an anonymous guest,
 * and only 4 of 18 first-lesson students came back on the same guest account: the
 * rest return on a new device session, usually under a new nickname, so the roster
 * grows by most of the class each lesson and nothing can match them to their old row.
 *
 * The free cap exists to sell Pro on rosters and reports (see freeTierLimits.ts:
 * "What it no longer sells is 'may your class attend the lesson'"). So while the
 * class has a live game, a seatless join is admitted past the cap, up to
 * LIVE_LESSON_ROSTER_CEILING, and the teacher sees that the roster is over the free
 * limit. Outside a live game the cap binds exactly as before.
 *
 * Mirrored in SQL by `enforce_free_student_cap` (migration
 * 20261130120000_live_lesson_seat_overflow.sql); keep the two ceilings equal.
 */
export const LIVE_LESSON_ROSTER_CEILING = FREE_TIER_LIMITS.studentsPerClass * 2;

export type SeatVerdict = 'open' | 'live_overflow' | 'full';

/** `limit` null = Pro (no roster cap). */
export function seatVerdict(currentCount: number, limit: number | null, liveLesson: boolean): SeatVerdict {
  if (limit === null || currentCount < limit) return 'open';
  if (liveLesson && currentCount < Math.max(LIVE_LESSON_ROSTER_CEILING, limit)) return 'live_overflow';
  return 'full';
}
