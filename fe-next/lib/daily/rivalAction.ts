import type { DailyModeId } from '@/lib/dailyModes';

/**
 * What the rival card offers to close the gap.
 *
 * The board sums every daily mode, so an unplayed mode is the obvious way up.
 * Once all are played there is nothing left to offer today (Word Tower, which
 * used to be the open-ended way up, left the daily challenge).
 */
export type RivalAction = { kind: 'play'; mode: DailyModeId } | null;

export function rivalAction(opts: {
  /** The closest rival is above you (or level with you). */
  chasing: boolean;
  /** Points between you and them. */
  gap: number;
  /** Next unplayed mode; null when every mode is played, undefined while loading. */
  next: DailyModeId | null | undefined;
}): RivalAction {
  if (!opts.chasing || !opts.next) return null;
  return { kind: 'play', mode: opts.next };
}
