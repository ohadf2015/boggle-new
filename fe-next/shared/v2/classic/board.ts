/** The board of Classic: five by five letters, and every everyday word that runs over it. */
import type { Lexicon } from '../globe/lexicon';

export const SIDE = 5;
export const CELLS = SIDE * SIDE;
/** Boards are drawn a few times and the richest one is played. */
const TRIES = 7;

/** Places count column by column, bottom first, like the tower's. Every letter touches the ones around it. */
export const NEAR: readonly (readonly number[])[] = Array.from({ length: CELLS }, (_, i) => {
  const c = Math.floor(i / SIDE);
  const r = i % SIDE;
  return Array.from({ length: CELLS }, (_x, k) => k).filter((k) => k !== i && Math.abs(Math.floor(k / SIDE) - c) <= 1 && Math.abs((k % SIDE) - r) <= 1);
});

/** Whether these places are on the board, next to each other, and none of them twice. */
export const joined = (path: readonly number[]): boolean => path.every((i, k) => i < CELLS && path.indexOf(i) === k && (k === 0 || NEAR[path[k - 1]].includes(i)));

export interface Spot { word: string; path: number[] }
export interface Board {
  letters: string[];
  /** Everyday words on it, most common first. */
  words: Spot[];
}

/** One long word goes in first, so there is always something big to find. */
function hideLong(lexicon: Lexicon, rng: () => number): string[] {
  const letters = new Array<string>(CELLS).fill('');
  const long = lexicon.words.filter((w) => w.length >= 6 && w.length <= 8);
  for (let n = 0; n < 60 && long.length; n++) {
    const word = long[Math.floor(rng() * long.length)];
    const path = [Math.floor(rng() * CELLS)];
    while (path.length < word.length) {
      const ways = NEAR[path[path.length - 1]].filter((k) => !path.includes(k));
      if (!ways.length) break;
      path.push(ways[Math.floor(rng() * ways.length)]);
    }
    if (path.length < word.length) continue;
    path.forEach((k, i) => { letters[k] = word[i]; });
    break;
  }
  return letters;
}

export function makeBoard(lexicon: Lexicon, rng: () => number): Board {
  let best: Board | null = null;
  let top = -1;
  for (let n = 0; n < TRIES; n++) {
    const letters = hideLong(lexicon, rng);
    lexicon.fill(letters, rng, 1500, NEAR);
    const words = lexicon.all(letters, NEAR);
    const worth = words.reduce((sum, w) => sum + Math.min(5, w.word.length - 2), 0);
    if (worth > top) {
      top = worth;
      best = { letters, words };
    }
  }
  return best!;
}

/** Where a place lands on the screen after so many quarter turns to the right. */
export function turned(i: number, quarters: number): { c: number; r: number } {
  let c = Math.floor(i / SIDE);
  let r = i % SIDE;
  for (let q = ((quarters % 4) + 4) % 4; q > 0; q--) [c, r] = [r, SIDE - 1 - c];
  return { c, r };
}
