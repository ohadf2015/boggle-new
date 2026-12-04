import type { DailyModeId } from '@/lib/dailyModes';
import { TOWER_METRES_TO_POINTS } from './mergeDailyLeaderboard';

/**
 * What the rival card offers to close the gap.
 *
 * The board sums every daily mode, so an unplayed mode is the obvious way up.
 * Once all four are played, Word Tower is the only one still open: its best
 * climb counts all day, so a higher climb adds `TOWER_METRES_TO_POINTS` per metre.
 */
export type RivalAction =
  | { kind: 'play'; mode: DailyModeId }
  | { kind: 'tower'; metres: number }
  | null;

export function rivalAction(opts: {
  /** The closest rival is above you (or level with you). */
  chasing: boolean;
  /** Points between you and them. */
  gap: number;
  /** Next unplayed mode; null when every mode is played, undefined while loading. */
  next: DailyModeId | null | undefined;
}): RivalAction {
  if (!opts.chasing || opts.next === undefined) return null;
  if (opts.next) return { kind: 'play', mode: opts.next };
  const metres = Math.ceil((Math.max(0, opts.gap) + 1) / TOWER_METRES_TO_POINTS);
  return { kind: 'tower', metres: Math.max(1, metres) };
}
