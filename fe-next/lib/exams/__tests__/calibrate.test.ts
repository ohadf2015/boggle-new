import { describe, expect, it } from 'vitest';
import { accuracyReport, type FrozenPrediction, type OfficialScore } from '../accuracy';
import { recalibrate, recalibrateDifficulty, type CalibrationPair } from '../calibrate';
import { predictionSd, START_BASELINE_LINK, START_LINK } from '../predict';
import { seededRandom } from '../random';

/** Invented scores, to catch bugs only. */
function pairs(n: number, intercept: number, slope: number): CalibrationPair[] {
  const random = seededRandom('scores');
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  return Array.from({ length: n }, () => {
    const x = normal();
    return { x, xSd: 0.35, official: intercept + slope * (x + 0.35 * normal()) + 5 * normal(), holdout: false };
  });
}

describe('recalibration', () => {
  it('without scores changes nothing', () => {
    expect(recalibrate(START_LINK, [], 'v')).toBe(START_LINK);
  });
  it('a few scores nudge the line, many decide it, and the range gets honester', () => {
    const few = recalibrate(START_LINK, pairs(5, 118, 14), 'v');
    const many = recalibrate(START_LINK, pairs(400, 118, 14), 'v');
    expect(few.intercept).toBeGreaterThan(105);
    expect(few.intercept).toBeLessThan(118);
    expect(many.intercept).toBeCloseTo(118, -0.5);
    expect(Math.abs(many.slope - 14)).toBeLessThan(2);
    expect(many.n).toBe(400);
    expect(predictionSd(many, 0, 0.35)).toBeLessThan(predictionSd(START_LINK, 0, 0.35));
  });
  it('the plain version is tuned on the same scores, so the comparison stays fair', () => {
    const data = pairs(300, 105, 20).map((p) => ({ ...p, xSd: 0, x: 0.6 + 0.15 * p.x }));
    const link = recalibrate(START_BASELINE_LINK, data, 'v');
    expect(Math.abs(link.intercept + link.slope * 0.6 - 105)).toBeLessThan(3);
  });
  it('refuses locked-away scores', () => {
    expect(() => recalibrate(START_LINK, [{ x: 0, xSd: 0, official: 100, holdout: true }], 'v')).toThrow('holdout');
  });
  it('moves a question most students miss toward harder', () => {
    const missed = recalibrateDifficulty({ a: 1, b: 0 }, Array.from({ length: 60 }, (_, i) => ({ theta: 0, correct: i % 3 === 0 })));
    expect(missed.b).toBeGreaterThan(0.4);
    expect(missed.bSd).toBeLessThan(0.5);
    expect(recalibrateDifficulty({ a: 1, b: 0.8 }, []).b).toBeCloseTo(0.8, 1);
  });
});

const guess = (over: Partial<FrozenPrediction> = {}): FrozenPrediction =>
  ({ playerId: 'a', createdAt: '2027-02-01T10:00:00Z', kind: 'adaptive', point: 110, low: 98, high: 122, baseline: null, countable: true, ...over });
const real = (over: Partial<OfficialScore> = {}): OfficialScore => ({ playerId: 'a', examDate: '2027-02-10', score: 104, holdout: true, ...over });

describe('accuracy report', () => {
  it('has no numbers at all while there are no scores', () => {
    expect(accuracyReport([guess()], [])).toMatchObject({ reported: 0, all: null, lockedAway: null, comparison: null });
  });
  it('counts only predictions made before the exam day, on a full fresh sitting', () => {
    expect(accuracyReport([guess({ createdAt: '2027-02-10T05:00:00Z' })], [real()]).all).toBeNull();
    expect(accuracyReport([guess({ countable: false })], [real()]).all).toBeNull();
    expect(accuracyReport([guess()], [real()]).all).toEqual({ n: 1, averageError: 6, bias: 6, inRange: 1 });
  });
  it('uses the latest prediction and each student once', () => {
    const report = accuracyReport([guess({ point: 90 }), guess({ createdAt: '2027-02-05T10:00:00Z', point: 103 })], [real(), real({ examDate: '2027-04-10', score: 120 })]);
    expect(report.all).toMatchObject({ n: 1, averageError: 1 });
  });
  it('compares both versions on the same locked-away students', () => {
    const fixed = guess({ kind: 'fixed', baseline: 120, createdAt: '2027-01-20T10:00:00Z' });
    const other = { playerId: 'b' };
    const report = accuracyReport([guess(), fixed, guess(other)], [real(), real({ ...other, holdout: false })]);
    expect(report.comparison).toEqual({ n: 1, ours: 6, plain: 16, improvement: 0.625 });
    expect(report.lockedAway!.n).toBe(1);
    expect(report.all!.n).toBe(2);
  });
});
