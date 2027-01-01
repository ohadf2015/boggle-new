/** A board with one secret in it: it runs over the board in one way only, and everyday words cross all of its letters. */
import { CELLS, NEAR, type Spot } from '../classic/board';
import type { Lexicon } from '../globe/lexicon';

const TRIES = 40;
/** Enough other words to dig with. */
const ENOUGH = 26;

export interface Site {
  letters: string[];
  secret: Spot;
  /** Everyday words on it without the secret, most common first. */
  words: Spot[];
}

/** A walk over the board that never crosses itself. */
function walk(n: number, rng: () => number): number[] | null {
  const path = [Math.floor(rng() * CELLS)];
  while (path.length < n) {
    const ways = NEAR[path[path.length - 1]].filter((k) => !path.includes(k));
    if (!ways.length) return null;
    path.push(ways[Math.floor(rng() * ways.length)]);
  }
  return path;
}

/** In how many ways this word runs over the board; stops counting at two. */
function ways(word: string, letters: readonly string[]): number {
  let n = 0;
  const dive = (i: number, at: number, path: number[]): void => {
    if (n > 1 || letters[i] !== word[at] || path.includes(i)) return;
    if (at === word.length - 1) { n++; return; }
    for (const k of NEAR[i]) dive(k, at + 1, [...path, i]);
  };
  letters.forEach((_, i) => dive(i, 0, []));
  return n;
}

export function makeSite(lexicon: Lexicon, word: string, rng: () => number): Site {
  let best: Site | null = null;
  let top = -1;
  for (let t = 0; t < TRIES && top < ENOUGH + 100; t++) {
    const path = walk(word.length, rng);
    if (!path) continue;
    const letters = new Array<string>(CELLS).fill('');
    path.forEach((k, i) => { letters[k] = word[i]; });
    lexicon.fill(letters, rng, 1500, NEAR);
    const words = lexicon.all(letters, NEAR).filter((w) => w.word !== word);
    const reached = path.filter((k) => words.some((w) => w.path.includes(k))).length;
    // One way to spell it matters most, then letters that can be dug up, then plenty of words.
    const worth = (ways(word, letters) === 1 ? 60 : 0) + (reached / path.length) * 40 + Math.min(ENOUGH, words.length);
    if (worth > top) {
      top = worth;
      best = { letters, secret: { word, path }, words };
    }
  }
  return best!;
}
