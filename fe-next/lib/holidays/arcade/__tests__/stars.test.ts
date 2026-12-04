// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { ARCADE_GAMES, type ArcadeGameId } from '../games';
import { nextGoal, readStars, recordStars, STAR_GOALS, starsFor } from '../stars';

beforeEach(() => localStorage.clear());

describe('arcade star goals', () => {
  it('Given every game, then it has three rising goals', () => {
    for (const id of Object.keys(ARCADE_GAMES) as ArcadeGameId[]) {
      const [a, b, c] = STAR_GOALS[id];
      expect(a, id).toBeGreaterThan(0);
      expect(b, id).toBeGreaterThan(a);
      expect(c, id).toBeGreaterThan(b);
    }
  });

  it('Given an untuned game, then its third star is the game\'s own win line (the finale\'s won check)', () => {
    expect(STAR_GOALS.presents[2]).toBe(8);
    expect(STAR_GOALS.splat[2]).toBe(20);
    expect(STAR_GOALS.dash[2]).toBe(40);
  });

  it('Given a count, then it earns the stars at or below it and points to the next goal', () => {
    expect(starsFor('latke', 0)).toBe(0);
    expect(nextGoal('latke', 0)).toBe(8);
    expect(starsFor('latke', 8)).toBe(1);
    expect(nextGoal('latke', 8)).toBe(20);
    expect(starsFor('latke', 39)).toBe(2);
    expect(starsFor('latke', 44)).toBe(3);
    expect(nextGoal('latke', 44)).toBeNull();
  });

  it('Given a worse round after a better one, then the kept best stars do not drop', () => {
    expect(recordStars('dash', 2)).toBe(2);
    expect(recordStars('dash', 1)).toBe(2);
    expect(readStars('dash')).toBe(2);
    expect(readStars('splat')).toBe(0);
  });
});
