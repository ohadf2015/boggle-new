import { describe, expect, it } from 'vitest';
import { blastPoints } from '../blastPoints';

describe('blastPoints', () => {
  it.each([[0, 0], [1200, 800], [1500, 1000], [9000, 1000], [-5, 0], [Number.NaN, 0]])('%d becomes %d', (score, points) => {
    expect(blastPoints(score)).toBe(points);
  });
});
