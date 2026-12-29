import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';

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
