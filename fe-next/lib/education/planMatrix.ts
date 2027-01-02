import { GOOGLE_AI_ON } from '@/lib/ai-service/googleAiSwitch';
import { FREE_TIER_LIMITS, PRO_LIMITS } from './freeTierLimits';

/**
 * The Free-vs-Pro comparison matrix, as data.
 *
 * Takes its limits from `freeTierLimits.ts` and nowhere else on purpose (the AI switch only hides a row). The matrix and `tierConfig.ts`
 * (where `TIER_CONFIGS` lives) are held in agreement by `__tests__/planMatrix.test.ts`.
 *
 * Why a fourth description of the same two tiers exists at all: the upgrade page's two cards
 * cannot be read across. The Free card lists "Unlimited classes ✗" while the Pro card beside
 * it says "Unlimited classes without cap worry" — different words, different order, no shared
 * rows. A teacher deciding on $9 has to hold both columns in their head and diff them. This
 * is the same information with the rows aligned, which is the one thing the cards structurally
 * cannot do.
 */

/**
 * A cell value.
 * - `number` — a hard cap, rendered as the figure.
 * - `null`   — unlimited. Same convention as `TierConfig.classes_limit`.
 * - `boolean`— has it / does not, rendered as a tick or a cross.
 */
export type PlanMatrixCell = number | null | boolean;

export interface PlanMatrixRow {
  /** i18n key suffix under `teacher.subscription.matrix`. */
  key: string;
  free: PlanMatrixCell;
  pro: PlanMatrixCell;
}

/**
 * Order matters: the three caps lead because they are the only rows where Free and Pro differ
 * by a number, and they are the reason a growing teacher upgrades. The three shared ticks sit
 * in the middle — they are load-bearing, not filler, because a column of crosses reads as a
 * crippled free tier and ours genuinely is not. Analytics lands last, alone, as the one thing
 * the money buys.
 *
 * Duels is not listed: it has 0 student_duels rows ever and is a dead feature (usage data § 2).
 * Advertising non-working/unused features wastes credibility on what is actually free.
 */
export const PLAN_MATRIX_ROWS: readonly PlanMatrixRow[] = [
  { key: 'classes', free: FREE_TIER_LIMITS.classes, pro: PRO_LIMITS.classes },
  { key: 'studentsPerClass', free: FREE_TIER_LIMITS.studentsPerClass, pro: PRO_LIMITS.studentsPerRoster },
  { key: 'assignmentsPerClass', free: FREE_TIER_LIMITS.assignmentsPerClass, pro: PRO_LIMITS.assignmentsPerClass },
  { key: 'liveClassGamesPerMonth', free: FREE_TIER_LIMITS.liveClassGamesPerMonth, pro: PRO_LIMITS.liveClassGamesPerMonth },
  ...(GOOGLE_AI_ON ? [{ key: 'aiListsPerMonth', free: FREE_TIER_LIMITS.aiListsPerMonth, pro: PRO_LIMITS.aiListsPerMonth }] : []),
  { key: 'certificates', free: FREE_TIER_LIMITS.certificates, pro: PRO_LIMITS.certificates },
  { key: 'customLists', free: true, pro: true },
  { key: 'noAds', free: true, pro: true },
  // Classroom bosses: the Lexicon Dragon is free, all 10 are Pro (CLASSROOM_BOSS_IDS; the test binds it).
  { key: 'bosses', free: 1, pro: 10 },
  { key: 'analytics', free: false, pro: true },
  { key: 'mastery', free: false, pro: true },
  { key: 'missedPractice', free: false, pro: true },
];
