import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

/**
 * The free-tier caps and Teacher Pro pricing — the paywall, in one place.
 *
 * The tier config (lib/education/tierConfig.ts) and the client upgrade page both import
 * from here, so there is exactly one place the numbers exist. `lib/education/__tests__/tierLimits.parity.test.ts` asserts the enforced
 * limits and the advertised copy still agree.
 *
 * ── History ──
 * 2026-08-23  tightened to 2 classes / 10 students, reasoning that at 30 the cap "could
 *             never bind" and Teacher Pro would have nothing to sell.
 * 2026-08-27  class count reopened to 3: at `classes: 1` a throwaway "Test" class
 *             permanently blocked the real one. Student cap deliberately left at 10.
 * 2026-08-31  student cap raised to 50. Reasoning below — this reverses the 08-23 call.
 *
 * ── Why the per-class cap moved off 10 ──
 * The 10-student cap was designed to bind on every real class (25-30), and it did. What it
 * did NOT do is monetize. Production over the module's entire history: 35 approved teachers,
 * 2 classrooms, and no approved teacher ever active on a second day. A paywall that trips
 * before the teacher has run one successful lesson does not convert them — it removes them.
 * You cannot upsell someone who never got to value.
 *
 * The category confirms where the paywall belongs. Verified first-party 2026-08-30:
 *   Blooket  free = up to 60 players per game; paid = extra modes, folders, reports
 *   Gimkit   free = unlimited players on featured modes; paid = pro modes, reports
 *   Kahoot   free = 10-40 by account type; paid = larger sessions + features
 * Blooket and Gimkit both let the whole class play for nothing and charge for REPORTING and
 * advanced modes. At 10 students we had the least usable free tier in the category while
 * charging for the same thing they charge for.
 *
 * So the paywall moved rather than opened. Teacher Pro still sells:
 *   - Analytics & printable reports (gated by components/teacher/ProGate.tsx — the one
 *     genuinely paid feature, and precisely what Blooket and Gimkit charge for)
 *   - Unlimited classes, for the secondary teacher with five or six sections
 * What it no longer sells is "may your class attend the lesson".
 *
 * 50 is not arbitrary: it is `MAX_PLAYERS_PER_ROOM` in shared/constants/gameConstants.ts,
 * the real technical ceiling of a live game. Setting the free cap to the engineering limit
 * means the advertised promise ("your whole class plays free") is one the product can keep.
 *
 * `__tests__/freeTierLimits.test.ts` pins the intent so neither half drifts by accident.
 *
 * 2026-09-21  `assignmentsPerClass: 3` — the usage-triggered paywall's teeth.
 *             The soft cap in AssignmentCreator binds at 3+ created assignments. 3 keeps a real week of assignments
 *             free — the same reasoning as the class cap: a paywall that
 *             binds before the teacher has run the loop removes them instead
 *             of converting them. Deleting an old assignment frees a slot, so
 *             the free path stays fully playable.
 */
export const FREE_TIER_LIMITS = {
  /** Classrooms a free teacher may own. Pro lifts this — the multi-section upsell. */
  classes: 3,
  /**
   * Students per classroom on the free tier. Matches MAX_PLAYERS_PER_ROOM (50) so a whole
   * real class fits. Do not lower this below ~35 without re-reading the header: a cap that
   * binds on an ordinary class blocks first use, and first use is the only use we get.
   */
  studentsPerClass: 50,
  /**
   * Assignments a free teacher may have per classroom (every lesson_assignments row).
   * Pro or a live access trial lifts this. The AssignmentCreator shows the upsell and
   * the enforce_free_assignment_cap insert trigger refuses the same rows server-side.
   */
  assignmentsPerClass: 3,
  /** "Make a list with AI" runs per calendar month (UTC). Pro or a live access trial lifts it. */
  aiListsPerMonth: 3,
  /**
   * Printable award certificates per class game: the podium (top three ranks). Pro prints one
   * for every student; the whole-class set comes from a route behind requireTeacherPro.
   */
  certificates: 3,
  /**
   * Live class games (a classroom round with REAL_CLASS_MIN_PLAYERS+ players) per calendar
   * month (UTC). Checked when a teacher opens a NEW live room, never on Play again inside an
   * open one, so a lesson in progress is never cut. Pro or a live access trial lifts it.
   *
   * 2026-12-20: the old caps bound on 5 of 167 teachers ever, so the busiest teachers never
   * needed Pro (the most active ran 27 class games over 11 days on free). 15 reaches the
   * three busiest teachers and nobody who played on a single day. Owner's call.
   */
  liveClassGamesPerMonth: 15,
} as const;

/**
 * What Teacher Pro changes. `null` = no cap. `studentsPerLiveGame` is the figure every
 * surface states for Pro students: a roster is uncapped for Pro (canAddStudent in
 * lib/subscriptions.ts) but a live game seats MAX_PLAYERS_PER_ROOM on every plan.
 */
export const PRO_LIMITS = {
  classes: null,
  assignmentsPerClass: null,
  studentsPerRoster: null,
  studentsPerLiveGame: MAX_PLAYERS_PER_ROOM,
  aiListsPerMonth: null,
  certificates: null,
  liveClassGamesPerMonth: null,
} as const;

/** Teacher Pro monthly price in USD. Used by client-side upgrade/landing pages. */
export const TEACHER_PRO_PRICE_USD = 9;
