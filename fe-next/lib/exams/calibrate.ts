/**
 * Re-fits the line from our estimate to the official scale once students report
 * official scores. Bayesian: the starting assumption counts as evidence, so ten
 * scores nudge the line and two hundred decide it.
 *
 * Only ever give this the TUNING rows. The locked-away part (`holdout`) exists
 * to grade the result and must not be read here.
 */
import { LEVEL_DIFFICULTY_SD } from './bank';
import { GRID, pCorrect } from './irt';
import type { Link } from './predict';

export interface CalibrationPair {
  /** Ability estimate, or percent correct (0-1) for the plain version. */
  x: number;
  xSd: number;
  official: number;
  holdout: boolean;
}

/** How many reported scores the starting guess about scatter is worth. */
const SCATTER_PRIOR_N = 10;

export function recalibrate(start: Link, pairs: readonly CalibrationPair[], version: string): Link {
  if (pairs.some((p) => p.holdout)) throw new Error('holdout scores must not be used for tuning');
  if (pairs.length === 0) return start;
  // A line with no doubt (the plain version) gets a loose prior, or data could never move it.
  const iSd = start.interceptSd || 30;
  const sSd = start.slopeSd || 60;
  const p00 = 1 / iSd ** 2;
  const p11 = 1 / sSd ** 2;
  const startScatter = start.residualSd || 10;

  let link: Link = { ...start, interceptSd: iSd, slopeSd: sSd, residualSd: startScatter };
  for (let round = 0; round < 25; round++) {
    let a = p00;
    let b = 0;
    let c = p11;
    let u = p00 * start.intercept;
    let v = p11 * start.slope;
    for (const { x, xSd, official } of pairs) {
      const w = 1 / (link.residualSd ** 2 + (link.slope * xSd) ** 2);
      a += w; b += w * x; c += w * x * x; u += w * official; v += w * x * official;
    }
    const det = a * c - b * b;
    const intercept = (c * u - b * v) / det;
    const slope = (a * v - b * u) / det;
    const extra = pairs.reduce((s, { x, xSd, official }) => s + (official - intercept - slope * x) ** 2 - (slope * xSd) ** 2, 0);
    const scatter = Math.sqrt(Math.max(9, (SCATTER_PRIOR_N * startScatter ** 2 + extra) / (SCATTER_PRIOR_N + pairs.length)));
    link = { version, intercept, slope, interceptSd: Math.sqrt(c / det), slopeSd: Math.sqrt(a / det), cov: -b / det, residualSd: scatter, n: pairs.length };
  }
  return link;
}

/** A question's difficulty after real answers, starting from the writer's guess. */
export function recalibrateDifficulty(
  start: { a: number; b: number }, answers: readonly { theta: number; correct: boolean }[], priorSd: number = LEVEL_DIFFICULTY_SD,
): { b: number; bSd: number } {
  const logs = GRID.map((b) => answers.reduce((s, { theta, correct }) => {
    const p = pCorrect(theta, start.a, b);
    return s + Math.log(correct ? p : 1 - p);
  }, -0.5 * ((b - start.b) / priorSd) ** 2));
  const top = Math.max(...logs);
  const w = logs.map((l) => Math.exp(l - top));
  const total = w.reduce((s, x) => s + x, 0);
  const mean = w.reduce((s, x, i) => s + x * GRID[i], 0) / total;
  return { b: mean, bSd: Math.sqrt(w.reduce((s, x, i) => s + x * (GRID[i] - mean) ** 2, 0) / total) };
}
