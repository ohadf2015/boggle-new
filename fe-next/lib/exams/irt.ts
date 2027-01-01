/**
 * Three-parameter logistic item response model with a fixed guessing rate.
 *
 * The bank has no real answers behind it yet, so each difficulty is a writer's
 * judgement. That doubt is integrated out (`bSd`), and questions on one passage
 * share a passage effect, so five questions on one text don't count as five
 * independent pieces of evidence.
 */
import type { ScoredAnswer } from './types';

const D = 1.702;
export const GUESS = 0.25;
/** How much one passage shifts a student up or down on all its questions. */
export const PASSAGE_SD = 0.5;

const GRID_MIN = -4;
const GRID_MAX = 4;
const GRID_STEP = 0.05;
export const GRID: readonly number[] = Array.from(
  { length: Math.round((GRID_MAX - GRID_MIN) / GRID_STEP) + 1 },
  (_, i) => GRID_MIN + i * GRID_STEP,
);

/** Five-point Gauss-Hermite rule for a standard normal. */
const NODES: readonly (readonly [number, number])[] = [
  [-2.856970013872806, 0.011257411327720],
  [-1.355626179974266, 0.222075922005613],
  [0, 0.533333333333333],
  [1.355626179974266, 0.222075922005613],
  [2.856970013872806, 0.011257411327720],
];

export const pCorrect = (theta: number, a: number, b: number): number =>
  GUESS + (1 - GUESS) / (1 + Math.exp(-D * a * (theta - b)));

/** Chance of a right answer with the item's own difficulty doubt averaged out. */
export const pCorrectMarginal = (theta: number, item: { a: number; b: number; bSd: number }): number =>
  item.bSd <= 0
    ? pCorrect(theta, item.a, item.b)
    : NODES.reduce((sum, [z, w]) => sum + w * pCorrect(theta, item.a, item.b + z * item.bSd), 0);

export interface Posterior {
  mean: number;
  sd: number;
  weights: number[];
}

export interface Prior {
  mean: number;
  sd: number;
}
export const STANDARD_PRIOR: Prior = { mean: 0, sd: 1 };

const answerChance = (theta: number, { item, correct }: ScoredAnswer) => {
  const p = pCorrectMarginal(theta, item);
  return correct ? p : 1 - p;
};

/** Ability estimate (posterior mean and spread) from a set of answers. */
export function estimate(answers: readonly ScoredAnswer[], prior: Prior = STANDARD_PRIOR): Posterior {
  const singles: ScoredAnswer[] = [];
  const passages = new Map<string, ScoredAnswer[]>();
  for (const answer of answers) {
    const pid = answer.item.passageId;
    if (!pid) singles.push(answer);
    else passages.set(pid, [...(passages.get(pid) ?? []), answer]);
  }

  const logs = GRID.map((theta) => {
    let log = -0.5 * ((theta - prior.mean) / prior.sd) ** 2;
    for (const answer of singles) log += Math.log(answerChance(theta, answer));
    for (const group of passages.values()) {
      let sum = 0;
      for (const [z, w] of NODES) {
        sum += w * group.reduce((product, answer) => product * answerChance(theta + z * PASSAGE_SD, answer), 1);
      }
      log += Math.log(sum);
    }
    return log;
  });

  const top = Math.max(...logs);
  const raw = logs.map((l) => Math.exp(l - top));
  const total = raw.reduce((s, v) => s + v, 0);
  const weights = raw.map((v) => v / total);
  const mean = weights.reduce((s, w, i) => s + w * GRID[i], 0);
  const variance = weights.reduce((s, w, i) => s + w * (GRID[i] - mean) ** 2, 0);
  return { mean, sd: Math.sqrt(variance), weights };
}
