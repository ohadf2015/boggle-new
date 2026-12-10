import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';

/** What the free teacher just tried to grow. */
export type TeacherPlanGateLimitType = 'classrooms' | 'students';

/** Where the paywall sheet opened. */
export type TeacherPlanGateSurface = 'classroom_create' | 'student_enroll';

/**
 * Hard usage wall for an approved teacher still on free / access-trial.
 * Polar Teacher Pro (`hasPro`) lifts it. Numbers come from FREE_TIER_LIMITS —
 * do not invent a second cap.
 */
export function isFreePlanUsageBlocked(hasPro: boolean, current: number, limit: number): boolean {
  if (hasPro) return false;
  return current >= limit;
}

export function freeClassroomCap(): number {
  return FREE_TIER_LIMITS.classes;
}

export function freeStudentCap(): number {
  return FREE_TIER_LIMITS.studentsPerClass;
}

/**
 * Digest CTA "over free-tier caps": at-or-over, matching StudentCapMeter /
 * isFreePlanUsageBlocked (`>=`), including the assignment soft cap.
 */
export function isDigestOverFreeTierCaps({
  hasPro,
  classroomCount,
  studentCounts,
  assignmentCounts = [],
}: {
  hasPro: boolean;
  classroomCount: number;
  studentCounts: readonly number[];
  assignmentCounts?: readonly number[];
}): boolean {
  if (hasPro) return false;
  if (isFreePlanUsageBlocked(false, classroomCount, FREE_TIER_LIMITS.classes)) return true;
  if (studentCounts.some((n) => isFreePlanUsageBlocked(false, n, FREE_TIER_LIMITS.studentsPerClass))) {
    return true;
  }
  return assignmentCounts.some((n) =>
    isFreePlanUsageBlocked(false, n, FREE_TIER_LIMITS.assignmentsPerClass),
  );
}

/** Paid Pro or a live access trial: the same entitlement `teacherHasProAccess` grants on the server. */
export function hasProAccess(state: { hasPro: boolean; accessTrialExpires: string | null }, nowMs: number): boolean {
  if (state.hasPro) return true;
  const end = state.accessTrialExpires ? Date.parse(state.accessTrialExpires) : NaN;
  return Number.isFinite(end) && end > nowMs;
}

/**
 * The at-cap wall should open a trial checkout unless a Polar trial was
 * already used or the teacher already has Pro. An ended free access window
 * never took a card — treating it as "no trial" is what showed a $9 button
 * and posted `trial: false` for capped teachers. The checkout route still
 * refuses a second Polar trial (`polarTrialBlocked`).
 */
export function capCheckoutRequestsTrial(state: {
  trialUsed?: boolean;
  accessTrialEnded?: boolean;
  hasPro?: boolean;
}): boolean {
  if (state.hasPro === true) return false;
  if (state.trialUsed === true) return false;
  return true;
}

/** Anonymous guest seats older than this, with no play in the window, are not a free-cap seat. */
export const ACTIVE_GUEST_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export interface FreeCapSeat {
  /** The teacher's own membership is a preview, not a student seat. */
  isTeacher?: boolean;
  isRehearsal?: boolean;
  /** Anonymous guest account. Named/registered students are false. */
  anonymous?: boolean;
  joinedAt?: string | null;
  /** Last play (`profiles.last_game_at`). Presence alone does not count as play. */
  lastPlayedAt?: string | null;
}

function withinWindow(iso: string | null | undefined, nowMs: number): boolean {
  if (!iso) return false;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) && nowMs - ms < ACTIVE_GUEST_WINDOW_MS && ms <= nowMs + 60_000;
}

/**
 * Whether one roster row fills a free-cap seat.
 * Rehearsal and named students count as they do today. An anonymous guest
 * counts only if they joined or played in the last 14 days.
 */
export function seatCountsTowardFreeCap(seat: FreeCapSeat, nowMs: number): boolean {
  if (seat.isTeacher) return false;
  if (seat.isRehearsal) return true;
  if (seat.anonymous !== true) return true;
  return withinWindow(seat.joinedAt, nowMs) || withinWindow(seat.lastPlayedAt, nowMs);
}

export function countActiveFreeSeats(seats: readonly FreeCapSeat[], nowMs: number): number {
  let n = 0;
  for (const seat of seats) {
    if (seatCountsTowardFreeCap(seat, nowMs)) n += 1;
  }
  return n;
}
