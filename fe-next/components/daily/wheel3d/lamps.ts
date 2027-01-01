/** Lamps on the plate's rim. A phone player finds about 30 words in a daily round, so most rounds nearly fill it. */
export const LAMPS = 40;
const TOP_LEVEL = 3;

export type LampLevel = 0 | 1 | 2 | 3;

/** One lamp a word; past a full rim the lamps start over in the next colour. */
export function lampLevel(index: number, words: number): LampLevel {
  const level = Math.floor((words - 1 - index) / LAMPS) + 1;
  return Math.max(0, Math.min(TOP_LEVEL, level)) as LampLevel;
}

/** The lamp the newest word lit. */
export const freshLamp = (words: number): number | null => (words > 0 ? (words - 1) % LAMPS : null);

/** The letter at twelve o'clock covers the lamps behind it, so the first word lights the first one clear of it. */
const FIRST = 2;

/** Degrees from twelve o'clock: clockwise, or the other way when the words read right to left. */
export const lampAngle = (index: number, dir: 'ltr' | 'rtl'): number => ((index + FIRST) * 360) / LAMPS * (dir === 'rtl' ? -1 : 1);
