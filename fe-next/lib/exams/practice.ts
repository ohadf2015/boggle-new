/**
 * Open practice: more of what the student gets wrong, and missed words come
 * back on the spaced-repetition schedule the class lessons already use.
 * Practice never moves the predicted score, so drilling can't inflate it.
 */
import { applyReview, isDue, type MemoryState } from '@/lib/education/wordMemory';
import { estimate } from './irt';
import { seededRandom } from './random';
import { SKILLS, type Bank, type Item, type Pool, type QuestionType, type ScoredAnswer, type Skill } from './types';

export interface PastAnswer {
  itemId: string;
  correct: boolean;
}
export interface SkillEstimate {
  type: QuestionType;
  skill: Skill;
  answered: number;
  correct: number;
  /** Ability in this skill, pulled toward the student's overall level while answers are few. */
  ability: number;
  /** How far below (positive) the student's own level. */
  gap: number;
}

/** A skill can differ from the overall level by about this much before the answers speak. */
const SKILL_SD = 0.6;
/** Aim a little below the estimate: about seven right out of ten keeps practice going. */
const EASIER_BY = 0.3;
const RECENT = 300;

/** What a review is about: the word itself where there is one, else the skill. */
export const memoryKey = (item: Pick<Item, 'type' | 'skill' | 'target'>): string =>
  item.target && item.skill !== 'connector' ? `word:${item.target.toLowerCase()}` : `skill:${item.type}:${item.skill}`;

const scored = (bank: Bank, past: readonly PastAnswer[]): ScoredAnswer[] =>
  past.slice(-RECENT).flatMap((p) => {
    const item = bank.items.get(p.itemId);
    return item ? [{ item, correct: p.correct }] : [];
  });

export function skillProfile(bank: Bank, past: readonly PastAnswer[]): { overall: number; answered: number; skills: SkillEstimate[] } {
  const answers = scored(bank, past);
  const overall = estimate(answers).mean;
  const bySkill = new Map<string, ScoredAnswer[]>();
  for (const a of answers) {
    const item = bank.items.get(a.item.id)!;
    const k = `${item.type}:${item.skill}`;
    bySkill.set(k, [...(bySkill.get(k) ?? []), a]);
  }
  const skills = (Object.keys(SKILLS) as QuestionType[]).flatMap((type) => (SKILLS[type] as readonly Skill[]).map((skill) => {
    const own = bySkill.get(`${type}:${skill}`) ?? [];
    const ability = own.length === 0 ? overall : estimate(own, { mean: overall, sd: SKILL_SD }).mean;
    return { type, skill, answered: own.length, correct: own.filter((a) => a.correct).length, ability, gap: overall - ability };
  }));
  return { overall, answered: answers.length, skills };
}

export interface PracticePick {
  /** One question, or a passage with its questions. */
  itemIds: string[];
  passageId?: string;
  reason: 'review' | 'weak' | 'mixed';
  skill: Skill;
}

export interface NextInput {
  bank: Bank;
  pool: Pool;
  past: readonly PastAnswer[];
  memory: ReadonlyMap<string, MemoryState>;
  today: string;
  seed: string;
  /** Limit practice to one question type. */
  only?: QuestionType;
  /** Shown in this sitting: never straight back, even when due. */
  recent?: ReadonlySet<string>;
}

export function nextPractice(input: NextInput): PracticePick | null {
  const { bank, pool, past, memory, today, only, recent = new Set<string>() } = input;
  const random = seededRandom(input.seed);
  const done = new Set(past.map((p) => p.itemId));
  const items = [...bank.items.values()].filter((i) => i.pool === pool && (!only || i.type === only) && !recent.has(i.id));
  if (items.length === 0) return null;

  const due = dueReview(items, done, memory, today, random);
  if (due) return asPick(bank, due, 'review', recent);

  const { skills, overall } = skillProfile(bank, past);
  const open = skills.filter((s) => items.some((i) => i.type === s.type && i.skill === s.skill));
  // Question types come up in equal shares; inside a type the weak skills come up more.
  const types = [...new Set(open.map((s) => s.type))];
  const type = types[Math.floor(random() * types.length)];
  const candidates = open.filter((s) => s.type === type);
  const weights = candidates.map((s) => Math.exp(2.5 * s.gap));
  let roll = random() * weights.reduce((a, b) => a + b, 0);
  const chosen = candidates.find((_, i) => (roll -= weights[i]) <= 0) ?? candidates[candidates.length - 1];

  const own = items.filter((i) => i.type === chosen.type && i.skill === chosen.skill);
  const fresh = own.filter((i) => !done.has(i.id));
  const target = (chosen.answered > 0 ? chosen.ability : overall) - EASIER_BY;
  const best = closest(fresh.length > 0 ? fresh : own, target, random);
  return asPick(bank, best, chosen.gap > 0.15 ? 'weak' : 'mixed', recent);
}

const closest = (items: readonly Item[], target: number, random: () => number): Item =>
  items.map((i) => ({ i, d: Math.abs(i.b - target) + random() * 0.4 })).reduce((a, b) => (b.d < a.d ? b : a)).i;

/** The longest-overdue memory, asked through a question the student hasn't seen where one exists. */
function dueReview(items: readonly Item[], done: ReadonlySet<string>, memory: ReadonlyMap<string, MemoryState>, today: string, random: () => number): Item | null {
  const due = [...memory].filter(([, m]) => isDue(m, today) && m.lastReviewDate < today)
    .sort(([, a], [, b]) => (a.nextReviewDate < b.nextReviewDate ? -1 : a.nextReviewDate > b.nextReviewDate ? 1 : 0));
  for (const [key] of due) {
    const about = items.filter((i) => memoryKey(i) === key);
    if (about.length === 0) continue;
    const fresh = about.filter((i) => !done.has(i.id));
    const from = fresh.length > 0 ? fresh : about;
    return from[Math.floor(random() * from.length)];
  }
  return null;
}

function asPick(bank: Bank, item: Item, reason: PracticePick['reason'], recent: ReadonlySet<string>): PracticePick {
  const passage = item.passageId ? bank.passages.get(item.passageId) : undefined;
  if (!passage) return { itemIds: [item.id], reason, skill: item.skill };
  return { itemIds: passage.itemIds.filter((id) => !recent.has(id)), passageId: passage.id, reason, skill: item.skill };
}

/**
 * One practice answer folded into its memory. Nothing is scheduled for a thing
 * the student simply knew the first time; a miss starts the schedule.
 */
export function reviewAnswer(prev: MemoryState | null, correct: boolean, today: string): MemoryState | null {
  if (!prev && correct) return null;
  return applyReview(prev, { correct, kind: 'context' }, today);
}
