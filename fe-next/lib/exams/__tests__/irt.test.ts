import { describe, expect, it } from 'vitest';
import { estimate, GUESS, pCorrect, pCorrectMarginal } from '../irt';
import type { ScoredAnswer } from '../types';

const answer = (b: number, correct: boolean, over: Partial<ScoredAnswer['item']> = {}): ScoredAnswer => ({ item: { id: `q${b}`, a: 1, b, bSd: 0, ...over }, correct });

describe('item response model', () => {
  it('gives a guesser one chance in four and a strong student nearly all', () => {
    expect(pCorrect(-6, 1, 0)).toBeCloseTo(GUESS, 3);
    expect(pCorrect(6, 1, 0)).toBeCloseTo(1, 3);
    expect(pCorrect(0, 1, 0)).toBeCloseTo(0.625, 3);
  });

  it('flattens the curve when the difficulty itself is in doubt', () => {
    const sure = { a: 1, b: 0, bSd: 0 };
    const unsure = { a: 1, b: 0, bSd: 1 };
    expect(pCorrectMarginal(1.5, unsure)).toBeLessThan(pCorrectMarginal(1.5, sure));
    expect(pCorrectMarginal(-1.5, unsure)).toBeGreaterThan(pCorrectMarginal(-1.5, sure));
  });

  it('starts from the average student when nothing was answered', () => {
    const { mean, sd } = estimate([]);
    expect(mean).toBeCloseTo(0, 6);
    expect(sd).toBeCloseTo(1, 2);
  });

  it('goes up with right answers, down with wrong ones, and gets surer with more', () => {
    const levels = [-1, -0.5, 0, 0.5, 1];
    const right = estimate(levels.map((b) => answer(b, true)));
    const wrong = estimate(levels.map((b) => answer(b, false)));
    expect(right.mean).toBeGreaterThan(0.5);
    expect(wrong.mean).toBeLessThan(-0.5);
    const mixed = (n: number) => estimate(Array.from({ length: n }, (_, i) => answer(0, i % 2 === 0))).sd;
    expect(mixed(40)).toBeLessThan(mixed(8));
  });

  it('a hard right answer counts for more than an easy one', () => {
    expect(estimate([answer(1.6, true)]).mean).toBeGreaterThan(estimate([answer(-1.6, true)]).mean);
  });

  it('five questions on one passage are weaker evidence than five separate ones', () => {
    const levels = [-0.4, -0.2, 0, 0.2, 0.4];
    const apart = estimate(levels.map((b) => answer(b, true)));
    const together = estimate(levels.map((b) => answer(b, true, { passageId: 'p' })));
    expect(together.sd).toBeGreaterThan(apart.sd);
    expect(together.mean).toBeLessThan(apart.mean);
  });
});
