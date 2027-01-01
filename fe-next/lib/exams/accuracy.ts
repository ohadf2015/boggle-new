/** How close past predictions came to the official scores students reported. */
export interface FrozenPrediction {
  playerId: string;
  createdAt: string;
  kind: 'adaptive' | 'fixed';
  point: number;
  low: number;
  high: number;
  baseline: number | null;
  /** False when the sitting reused a question or its clock was missed. */
  countable: boolean;
}
export interface OfficialScore {
  playerId: string;
  /** Day of the official exam, 'YYYY-MM-DD'. */
  examDate: string;
  score: number;
  holdout: boolean;
}
export interface AccuracyGroup {
  n: number;
  /** Average size of the miss, in points. */
  averageError: number;
  /** Positive = we predict too high. */
  bias: number;
  /** Share of official scores that fell inside the 80% range. */
  inRange: number;
}
export interface Comparison {
  n: number;
  ours: number;
  plain: number;
  /** 0.25 = our average miss is 25% smaller than the plain version's. */
  improvement: number;
}
export interface AccuracyReport {
  reported: number;
  /** Everyone with a prediction made before their exam day. Null = no scores yet. */
  all: AccuracyGroup | null;
  /** Only scores locked away before tuning: the group a claim may rest on. */
  lockedAway: AccuracyGroup | null;
  /** Same students, both versions, locked-away scores only. */
  comparison: Comparison | null;
  /** Below this many locked-away scores nothing is claimed. */
  needed: number;
}

export const SCORES_NEEDED = 100;

/** The exam day starts at local midnight; a prediction from that day could follow the exam. */
const before = (p: FrozenPrediction, examDate: string) => p.createdAt.slice(0, 10) < examDate;
const latest = (list: FrozenPrediction[]) => list.reduce<FrozenPrediction | null>((a, b) => (!a || b.createdAt > a.createdAt ? b : a), null);

interface Pair {
  official: OfficialScore;
  ours: FrozenPrediction;
  plain: FrozenPrediction | null;
}

export function pairUp(predictions: readonly FrozenPrediction[], scores: readonly OfficialScore[]): Pair[] {
  // One score per student: their first official exam after a prediction, so nobody counts twice.
  const out = new Map<string, Pair>();
  for (const official of [...scores].sort((a, b) => (a.examDate < b.examDate ? -1 : 1))) {
    if (out.has(official.playerId)) continue;
    const usable = predictions.filter((p) => p.playerId === official.playerId && p.countable && before(p, official.examDate));
    const ours = latest(usable);
    if (ours) out.set(official.playerId, { official, ours, plain: latest(usable.filter((p) => p.baseline !== null)) });
  }
  return [...out.values()];
}

const mean = (list: readonly number[]) => list.reduce((s, v) => s + v, 0) / list.length;

function group(pairs: readonly Pair[]): AccuracyGroup | null {
  if (pairs.length === 0) return null;
  const miss = pairs.map((p) => p.ours.point - p.official.score);
  return {
    n: pairs.length, averageError: mean(miss.map(Math.abs)), bias: mean(miss),
    inRange: mean(pairs.map((p) => (p.official.score >= p.ours.low && p.official.score <= p.ours.high ? 1 : 0))),
  };
}

export function accuracyReport(predictions: readonly FrozenPrediction[], scores: readonly OfficialScore[]): AccuracyReport {
  const pairs = pairUp(predictions, scores);
  const locked = pairs.filter((p) => p.official.holdout);
  const both = locked.filter((p) => p.plain !== null);
  const ours = both.length ? mean(both.map((p) => Math.abs(p.ours.point - p.official.score))) : 0;
  const plain = both.length ? mean(both.map((p) => Math.abs(p.plain!.baseline! - p.official.score))) : 0;
  return {
    reported: scores.length, all: group(pairs), lockedAway: group(locked), needed: SCORES_NEEDED,
    comparison: both.length ? { n: both.length, ours, plain, improvement: plain > 0 ? 1 - ours / plain : 0 } : null,
  };
}
