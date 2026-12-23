/** World Clash: one globe of letters, everybody on it at once. Swipe a word and its tiles are yours. */
import type { Award } from '../types';

export interface GlobeWords {
  source: string;
  /** Everyday words, most common first, split by spaces. */
  words: string;
}

export interface GlobeCount {
  seat: string;
  land: number;
  words: number;
  /** Longest word, as people read it. */
  best: string;
}

export interface GlobeView {
  /** One letter per tile. */
  letters: string;
  /** One character per tile: `sides[code - 48]` owns it, '.' is nobody's. */
  own: string;
  sides: string[];
  /** The tile with the star on it. */
  star: number | null;
  /** Only for me, after a while without a word: one that is there to be found. */
  hint: number[] | null;
  /** Who took my land just now: hitting them back before this moment takes more. */
  grudge: { seat: string; until: number } | null;
  /** Least land first, the way the count is shown. */
  count: GlobeCount[] | null;
  finale: { order: string[]; awards: Award[]; best: Record<string, GlobeCount & { stolen: number }> } | null;
}

export const sideAt = (own: string, tile: number): number => (own[tile] === '.' ? -1 : own.charCodeAt(tile) - 48);
export const sideCode = (side: number): string => (side < 0 ? '.' : String.fromCharCode(48 + side));
