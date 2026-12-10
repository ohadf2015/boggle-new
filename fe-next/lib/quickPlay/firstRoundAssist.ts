/**
 * Uncoached first round: name one short word and cap the clock.
 *
 * PostHog (www.lexiclash.live, 2026-12-03..10): round 1 bails at a median of
 * 4s (classic/wheel) while completions cluster at the 60–120s clock. The
 * coached path already finishes on its own clock — do not rewrite it.
 */

export const FIRST_ROUND_NO_WORD_FINISH_SEC = 8;

const SWIPEABLE_MAX = 5;

export function isFirstRoundAssist(config: { coach?: boolean; hintWord?: string }): boolean {
  return !config.coach && typeof config.hintWord === 'string' && config.hintWord.length > 0;
}

/** Shortest word already on the board. Never the word-hunt target. */
export function starterHintWord(
  words: readonly string[],
  opts: { mode: string; targetWord?: string },
): string | undefined {
  const banned = opts.mode === 'word-hunt' && opts.targetWord ? opts.targetWord.toLowerCase() : '';
  const eligible = words.map((w) => w.toLowerCase()).filter((w) => w.length >= 3 && w !== banned);
  if (eligible.length === 0) return undefined;
  const short = eligible.filter((w) => w.length <= SWIPEABLE_MAX);
  const pool = (short.length > 0 ? short : eligible).slice();
  pool.sort((a, b) => a.length - b.length || a.localeCompare(b));
  return pool[0];
}

/**
 * Teaching round: 8s clock, no rival race. A coached round and a round with
 * no starter word are returned unchanged (same reference).
 */
export function withFirstRoundAssist<T extends {
  coach?: boolean;
  hintWord?: string;
  durationSec: number;
  ghosts?: unknown[];
}>(config: T): T {
  if (!isFirstRoundAssist(config)) return config;
  return {
    ...config,
    durationSec: Math.min(config.durationSec, FIRST_ROUND_NO_WORD_FINISH_SEC),
    ghosts: [] as T['ghosts'],
  };
}
