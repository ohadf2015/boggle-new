import { describe, expect, it } from 'vitest';
import { TILES, TILE_COUNT, isPath } from '../globe/grid';
import { pathFor } from '../globe/typed';

/** A globe of x with one word laid along tiles that touch. */
function globe(word: string, from: number): { letters: string[]; path: number[] } {
  const letters = Array.from({ length: TILE_COUNT }, () => 'x');
  const path = [from];
  while (path.length < word.length) path.push(TILES[path[path.length - 1]].near.find((n) => !path.includes(n))!);
  path.forEach((t, i) => { letters[t] = word[i]; });
  return { letters, path };
}

describe('typing a word on the globe', () => {
  it('finds the tiles that spell it', () => {
    const { letters } = globe('tiger', 40);
    const path = pathFor('tiger', letters, () => 0)!;
    expect(path.map((i) => letters[i]).join('')).toBe('tiger');
    expect(isPath(path)).toBe(true);
    expect(new Set(path).size).toBe(5);
  });
  it('says so when the word is not there', () => {
    expect(pathFor('zebra', globe('tiger', 40).letters, () => 0)).toBeNull();
    expect(pathFor('', globe('tiger', 40).letters, () => 0)).toBeNull();
  });
  it('picks the best spot when the word is there twice', () => {
    const { letters, path } = globe('cat', 10);
    const far = globe('cat', 120).path;
    far.forEach((t, i) => { letters[t] = 'cat'[i]; });
    expect(pathFor('cat', letters, (i) => (far.includes(i) ? 1 : 0))).toEqual(far);
    expect(pathFor('cat', letters, (i) => (path.includes(i) ? 1 : 0))).toEqual(path);
  });
  it('stays quick on a globe full of the same letter', () => {
    const t = performance.now();
    pathFor('aaaaaaaaa', Array.from({ length: TILE_COUNT }, () => 'a'), () => 0);
    expect(performance.now() - t).toBeLessThan(120);
  });
});
