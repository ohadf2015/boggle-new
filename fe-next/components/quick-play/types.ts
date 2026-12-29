/**
 * Quick Play shared client types. Server-side counterparts live in
 * backend/modules/quickPlayRound.ts / quickPlaySubmit.ts — keep in sync.
 */
import type { RoundLuck } from '@/shared/utils/roundLuck';
import type { QuickGhostRival } from '@/lib/quickPlay/ghostRivals';
import type { GoldenCell } from '@/shared/utils/goldenTile';
import type { WeeklyThemeId } from '@/shared/utils/weeklyTheme';

export type { QuickGhostRival };

export type QuickMode = 'classic' | 'blast' | 'word-hunt' | 'wheel-rush';

export const QUICK_MODES: QuickMode[] = ['classic', 'blast', 'word-hunt', 'wheel-rush'];

/** What a player can start a round with: a mode, or a surprise. */
export type ModeSelection = QuickMode | 'random';

export interface QuickWheelPuzzle {
  centerLetter: string;
  outerLetters: string[];
  allLetters: string[];
  puzzleDate: string;
  language: string;
  puzzleNumber: number;
}

export interface QuickRoundConfig {
  mode: QuickMode;
  seed: string;
  language: string;
  durationSec: number;
  grid: string[][];
  wheel?: QuickWheelPuzzle;
  /** Present only for wheel-rush (client-side validation needs it); stripped for grid modes */
  words?: string[];
  /** Seeded target word for word-hunt only */
  targetWord?: string;
  totalWords: number;
  /** Every solver word scored — the cheat ceiling, never a target (nobody gets near it). */
  perfectScore: number;
  /** The 60-second target score. Missing on rounds from an older server. */
  parScore?: number;
  /** Words in the par. Missing on rounds from an older server. */
  parWords?: number;
  /**
   * Real players' recent results on this mode, paced across the round clock so
   * a solo round reads as a live race. Empty when nobody has played the mode
   * yet, or when the lookup failed — the round still runs.
   */
  ghosts?: QuickGhostRival[];
  /** Classic, some boards: words traced through this cell score double (server-picked from the seed). */
  goldenTile?: GoldenCell;
  /** Coached first round: a known word planted on the board, for the idle hint. */
  hintWord?: string;
  /** Weekly themed board: this week's theme id. */
  theme?: WeeklyThemeId;
  /** Client-only: this round is the coached first game (clock waits for the first word). */
  coach?: boolean;
}

/**
 * What a round is measured against: the 60-second par when the server sent one,
 * else the solver perfect (older servers). Score %, ghost rivals and the words
 * line on the results screen all read this, so they share one scale.
 */
export function roundTarget(cfg: Pick<QuickRoundConfig, 'perfectScore' | 'totalWords' | 'parScore' | 'parWords'>): {
  score: number;
  words: number;
} {
  const usePar = typeof cfg.parScore === 'number' && cfg.parScore > 0;
  return {
    score: usePar ? (cfg.parScore as number) : cfg.perfectScore,
    words: usePar && typeof cfg.parWords === 'number' && cfg.parWords > 0 ? cfg.parWords : cfg.totalWords,
  };
}

export interface QuickRoundResult {
  mode: QuickMode;
  seed: string;
  score: number;
  /** The round's target (par when the server sent one — see roundTarget). */
  perfectScore: number;
  /** score/target as 0-100, capped at 100 */
  scorePct: number;
  wordsFound: number;
  totalWords: number;
  durationMs: number;
  /** word-hunt only: the seeded mystery word and whether the player found it */
  targetWord?: string;
  targetWordFound?: boolean;
  /** Words found in this round, with their per-word scores */
  words?: Array<{ word: string; score: number }>;
}

export interface QuickSubmitOutcome {
  scorePct: number;
  coins: number;
  xp: number;
  /** Server total XP after this round; absent on the local fallback outcome. */
  newTotalXp?: number | null;
  percentileToday: number;
  history: number[];
  /** All-time Quick Rank points (sum of score_pct) */
  totalPoints: number;
  /** Lucky or jackpot round; its bonus is already inside `coins`. */
  luck?: RoundLuck | null;
}
