/**
 * Who may run LexiClash with a class, decided in one place.
 *
 * Since Dec 2026 a new teacher starts Teacher Pro (a card, then a free trial) before the
 * first class. Until then they get the teaser: look around and play a sample game.
 *
 *   pro        paid, on the card trial, a gift, a school payment, or an old live access window
 *   kept_free  a teacher with the free plan (its caps still apply): from before the change, who
 *              was promised it, or one who signed up in the Android app; or an admin
 *   needs_card everyone else: a new teacher, or one whose trial ended without a payment
 *
 * "From before the change" is a row in `teacher_free_plan_keepers`, filled once by
 * 20261224120000_teacher_card_trial_gate.sql. To end the free plan for those teachers, set
 * `ends_at` on their rows: the app and the database triggers both read it.
 *
 * Teacher Pro can't be bought in the Android app, so a teacher who signs up there gets a row too
 * (appFreeStart.ts). The backfilled rows share one `created_at`; every later row is an app sign-up.
 */
export type TeacherPlanAccess = 'pro' | 'kept_free' | 'needs_card';

export interface TeacherPlanSignals {
  /** Pro entitlement (`teacherHasProAccess`); null when it could not be read. */
  proAccess: boolean | null;
  /** A live row in teacher_free_plan_keepers; null when it could not be read. */
  keepsFreePlan: boolean | null;
  isAdmin?: boolean | null;
}

/**
 * Null means "could not tell". Every caller lets the teacher through on null: a failed read
 * must never put a card wall in front of a teacher who is standing in class.
 */
export function teacherPlanAccessFrom({ proAccess, keepsFreePlan, isAdmin }: TeacherPlanSignals): TeacherPlanAccess | null {
  if (proAccess === true) return 'pro';
  if (isAdmin === true || keepsFreePlan === true) return 'kept_free';
  if (proAccess === null || keepsFreePlan === null) return null;
  return 'needs_card';
}

/** The API's answer as the client may use it; anything unexpected is "could not tell". */
export function readTeacherPlanAccess(value: unknown): TeacherPlanAccess | null {
  return value === 'pro' || value === 'kept_free' || value === 'needs_card' ? value : null;
}

/** True while the row still promises the free plan. */
export function keeperRowIsLive(row: { ends_at?: string | null } | null | undefined, nowMs: number): boolean {
  if (!row) return false;
  if (!row.ends_at) return true;
  const end = Date.parse(row.ends_at);
  return Number.isFinite(end) ? end > nowMs : true;
}

/** Error code the class, assignment, AI list and live game refusals share. */
export const TEACHER_CARD_REQUIRED = 'TEACHER_CARD_REQUIRED';

/** Classes a teacher may add before the card trial. The ones they already have are kept. */
export const NO_PLAN_CLASS_LIMIT = 0;
