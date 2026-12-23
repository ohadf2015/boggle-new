// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { RARE_HATS, foundHats, keepHat, mayWear, openGift } from '../hud/gifts';

const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('the gift after a game', () => {
  beforeEach(() => localStorage.clear());
  it('is always something new to wear, and now and then a rare one', () => {
    const rng = dice(4);
    const all = Array.from({ length: 400 }, () => openGift(rng, 3, []));
    expect(all.every((g) => g.hat > 0 && g.hat !== 3)).toBe(true);
    const rare = all.filter((g) => g.rare).length / all.length;
    expect(rare).toBeGreaterThan(0.17);
    expect(rare).toBeLessThan(0.33);
    expect(all.every((g) => g.rare === RARE_HATS.includes(g.hat))).toBe(true);
  });
  it('remembers rare hats, survives junk, and stops promising what they own', () => {
    expect(mayWear(8, foundHats())).toBe(false);
    keepHat(8);
    keepHat(8);
    keepHat(2);
    expect(foundHats()).toEqual([8]);
    keepHat(9);
    const rng = dice(9);
    expect(Array.from({ length: 100 }, () => openGift(rng, 1, foundHats())).some((g) => g.rare)).toBe(false);
    localStorage.setItem('lexiclash-v2-hats', '{oops');
    expect(foundHats()).toEqual([]);
  });
});
