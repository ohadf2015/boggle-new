import type { ClueData } from './types';

export const CROWD = 1000;
/**
 * How many real answers weigh as much as the estimate. At 300 real answers to a
 * clue the numbers are half estimate, half what players really said; at 3,000
 * they are nine tenths real.
 */
export const ESTIMATE_WEIGHT = 300;

/** Real answers per clue. The server keeps one; it never holds who said what. */
export interface AnswerTally {
  /** Normalised word to times said. */
  get(clueKey: string): ReadonlyMap<string, number>;
  add(clueKey: string, word: string): void;
}

export class MemoryTally implements AnswerTally {
  private readonly map = new Map<string, Map<string, number>>();
  private static readonly EMPTY: ReadonlyMap<string, number> = new Map();

  get(clueKey: string): ReadonlyMap<string, number> {
    return this.map.get(clueKey) ?? MemoryTally.EMPTY;
  }

  add(clueKey: string, word: string): void {
    const said = this.map.get(clueKey) ?? new Map<string, number>();
    // A word nobody else said is remembered too, but one clue cannot grow for ever.
    if (!said.has(word) && said.size >= 5000) return;
    said.set(word, (said.get(word) ?? 0) + 1);
    this.map.set(clueKey, said);
  }
}

export interface Crowd {
  /** People in 1,000 who said this word. */
  count(word: string): number;
  /** Words with at least one person, most common first. */
  ranked: { word: string; n: number }[];
  /** Real answers behind these numbers. */
  real: number;
}

/** The crowd for one clue: the estimate, pulled towards the real answers so far. */
export function crowdFor(clue: ClueData, said: ReadonlyMap<string, number>): Crowd {
  let real = 0;
  for (const c of said.values()) real += c;
  const count = (word: string): number => {
    const guess = Object.prototype.hasOwnProperty.call(clue.crowd, word) ? clue.crowd[word] : 0;
    if (real === 0) return guess;
    const share = (guess / CROWD) * ESTIMATE_WEIGHT + (said.get(word) ?? 0);
    return Math.round((share / (ESTIMATE_WEIGHT + real)) * CROWD);
  };
  const words = new Set([...Object.keys(clue.crowd), ...said.keys()]);
  const ranked = [...words]
    .map((word) => ({ word, n: count(word) }))
    .filter((e) => e.n > 0)
    .sort((a, b) => b.n - a.n || (a.word < b.word ? -1 : 1));
  return { count, ranked, real };
}

/** 100 when nobody said it, about 1 when everybody did. */
export function rarityPoints(n: number): number {
  return Math.max(1, Math.round(100 * (1 - Math.log10(n + 1) / 3)));
}
