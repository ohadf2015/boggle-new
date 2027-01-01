/**
 * From ability to a number on the exam's 50-150 scale, with an 80% range.
 *
 * NOT YET PROVEN. Nobody has published how ability on our questions lines up
 * with the official scale, so the starting link is an assumption and the range
 * carries that doubt as well as the test's own error. `calibrate.ts` replaces
 * the link once students report official scores.
 */
import { estimate } from './irt';
import type { Prediction, ScoredAnswer } from './types';

export const SCALE_MIN = 50;
export const SCALE_MAX = 150;
const Z80 = 1.2816;

/** score = intercept + slope * x, with the doubt about both and the scatter left over. */
export interface Link {
  version: string;
  intercept: number;
  slope: number;
  interceptSd: number;
  slopeSd: number;
  /** Covariance of intercept and slope. */
  cov: number;
  /** Scatter of official scores around the line: the official test's own error, a good or bad day. */
  residualSd: number;
  /** Reported official scores behind it. 0 = pure assumption. */
  n: number;
}

/** Assumed: an average student lands near the middle of the scale, one step of ability is 20 points. */
export const START_LINK: Link = {
  version: 'irt-1-uncalibrated', intercept: 105, slope: 20, interceptSd: 6, slopeSd: 3, cov: 0, residualSd: 6, n: 0,
};

/** The version to beat: percent correct stretched over the whole scale. */
export const START_BASELINE_LINK: Link = {
  version: 'percent-1-uncalibrated', intercept: 50, slope: 100, interceptSd: 0, slopeSd: 0, cov: 0, residualSd: 0, n: 0,
};

const clamp = (v: number) => Math.min(SCALE_MAX, Math.max(SCALE_MIN, v));

export const applyLink = (link: Link, x: number): number => Math.round(clamp(link.intercept + link.slope * x));

export function predictionSd(link: Link, x: number, xSd: number): number {
  const line = link.interceptSd ** 2 + x ** 2 * link.slopeSd ** 2 + 2 * x * link.cov;
  return Math.sqrt(link.slope ** 2 * xSd ** 2 + Math.max(0, line) + link.residualSd ** 2);
}

export const percentCorrect = (answers: readonly { correct: boolean }[]): number =>
  answers.length === 0 ? 0 : answers.filter((a) => a.correct).length / answers.length;

export function predict(
  answers: readonly ScoredAnswer[],
  kind: 'adaptive' | 'fixed',
  link: Link = START_LINK,
  baselineLink: Link = START_BASELINE_LINK,
): Prediction {
  const { mean, sd } = estimate(answers);
  const centre = link.intercept + link.slope * mean;
  const spread = Z80 * predictionSd(link, mean, sd);
  return {
    modelVersion: link.version,
    point: Math.round(clamp(centre)),
    low: Math.floor(clamp(centre - spread)),
    high: Math.ceil(clamp(centre + spread)),
    theta: mean,
    thetaSd: sd,
    baseline: kind === 'fixed' ? applyLink(baselineLink, percentCorrect(answers)) : null,
  };
}
