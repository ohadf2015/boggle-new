/** For people who type: where on the globe, or on another board, is this word? */
import { TILES } from './grid';

const GLOBE = TILES.map((t) => t.near);
/** Enough to see every real spot; a globe full of one letter must not freeze the screen. */
const MOST_STEPS = 20_000;

/** The best path that spells `word` (normalised letters), or null. `worth` says how good each tile is to take. */
export function pathFor(word: string, letters: ArrayLike<string>, worth: (tile: number) => number, near: readonly (readonly number[])[] = GLOBE): number[] | null {
  if (!word) return null;
  let best: number[] | null = null;
  let top = -Infinity;
  let steps = 0;
  const path: number[] = [];
  const go = (tile: number, sum: number): void => {
    if (letters[tile] !== word[path.length] || path.includes(tile) || steps++ > MOST_STEPS) return;
    path.push(tile);
    const total = sum + worth(tile);
    if (path.length === word.length) {
      if (total > top) {
        top = total;
        best = [...path];
      }
    } else for (const n of near[tile]) go(n, total);
    path.pop();
  };
  near.forEach((_, i) => go(i, 0));
  return best;
}
