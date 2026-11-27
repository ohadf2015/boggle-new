/**
 * Word Tree: one tree per student, grown by every word in the word memory
 * (all lessons). Pure; computed from the GET /api/education/word-memory words.
 */
import { STRENGTHS, type Strength, type StoredStrength } from '@/lib/education/wordMemory';

export const TREE_STAGES = ['seed', 'sapling', 'young', 'leafy', 'blossom', 'golden'] as const;
export type TreeStage = (typeof TREE_STAGES)[number];

/** Points where each stage starts. A mastered 12-word lesson (12 x Flower = 36) is a Young tree; Golden is ~150 Flower words. */
export const TREE_THRESHOLDS = [0, 8, 30, 80, 180, 450] as const;

const POINTS: Record<Strength, number> = { seed: 0, sprout: 1, plant: 2, flower: 3, gold: 4 };

export interface TreeWord {
  word?: string;
  /** Wilted one stage when past due: a wilting word counts at the stage it wilted to. */
  strength: Strength;
  storedStrength: StoredStrength;
  due: boolean;
}

export interface WordTree {
  points: number;
  stage: TreeStage;
  stageIndex: number;
  /** 0..1 through the current stage (1 at Golden). */
  progress: number;
  /** remaining = points to the next stage = how many words must each grow one stage (every stage step is worth one point). */
  next: { stage: TreeStage; remaining: number } | null;
  growing: number;
  leaves: number;
  flowers: number;
  fruits: number;
  /** Due words: shown as dry leaves ("needs water") until reviewed. */
  dry: number;
}

export function stageForPoints(points: number): number {
  let i = 0;
  while (i + 1 < TREE_THRESHOLDS.length && points >= TREE_THRESHOLDS[i + 1]) i += 1;
  return i;
}

const wordKey = (word: string) => word.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
const rank = (s: Strength) => STRENGTHS.indexOf(s);

/** A word taught in several lessons is one word: its strongest copy, needing water if any copy is due. */
export function mergeWordCopies<T extends TreeWord>(words: readonly T[]): T[] {
  const byWord = new Map<string, T>();
  words.forEach((w, i) => {
    const k = w.word === undefined ? `#${i}` : wordKey(w.word);
    const prev = byWord.get(k);
    if (!prev) {
      byWord.set(k, w);
      return;
    }
    const stronger = rank(w.strength) > rank(prev.strength) ? w : prev;
    byWord.set(k, { ...stronger, due: prev.due || w.due });
  });
  return [...byWord.values()];
}

export function wordTree(words: readonly TreeWord[]): WordTree {
  const merged = mergeWordCopies(words);
  let points = 0;
  let leaves = 0;
  let flowers = 0;
  let fruits = 0;
  let dry = 0;
  for (const w of merged) {
    points += POINTS[w.strength] ?? 0;
    if (w.strength === 'plant') leaves += 1;
    else if (w.strength === 'flower') flowers += 1;
    else if (w.strength === 'gold') fruits += 1;
    if (w.due) dry += 1;
  }
  const stageIndex = stageForPoints(points);
  const start = TREE_THRESHOLDS[stageIndex];
  const end = TREE_THRESHOLDS[stageIndex + 1];
  return {
    points,
    stage: TREE_STAGES[stageIndex],
    stageIndex,
    progress: end === undefined ? 1 : (points - start) / (end - start),
    next: end === undefined ? null : { stage: TREE_STAGES[stageIndex + 1], remaining: end - points },
    growing: merged.length,
    leaves,
    flowers,
    fruits,
    dry,
  };
}

export interface TreeSeen {
  points: number;
  stageIndex: number;
}

/** What to animate on open: growth since the last visit only (a wilted word never shows as a loss). */
export function treeGrowth(seen: TreeSeen | null, now: WordTree): { gained: number; fromPoints: number; stageUp: boolean } {
  if (!seen || seen.points >= now.points) return { gained: 0, fromPoints: now.points, stageUp: false };
  return { gained: now.points - seen.points, fromPoints: seen.points, stageUp: now.stageIndex > seen.stageIndex };
}
