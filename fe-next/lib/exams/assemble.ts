/**
 * The practice exam's shape. Six scored sections, each with its own clock, and
 * the next section's difficulty follows the answers so far. Within a section
 * nothing adapts, as in the real exam.
 *
 * Source: public descriptions of the exam (search summaries; the official page
 * could not be opened from the build machine). The one or two unscored trial
 * sections some students get are not simulated.
 */
import { estimate } from './irt';
import { seededRandom, shuffled } from './random';
import { EXAM_SECTIONS, type SectionPlan } from './shape';
import type { Bank, Item, Passage, Pool, QuestionType, ScoredAnswer } from './types';

/** First section is broad and middling; later ones sit close to the estimate. */
const spread = (count: number, first: boolean) =>
  Array.from({ length: count }, (_, i) => (count === 1 ? 0 : (i / (count - 1) - 0.5) * 2) * (first ? 0.9 : 0.5));

export interface PickInput {
  bank: Bank;
  pool: Pool;
  plan: SectionPlan;
  answers: readonly ScoredAnswer[];
  /** Question and passage ids this student must not get again. */
  seen: ReadonlySet<string>;
  seed: string;
}
export interface PickedSection {
  itemIds: string[];
  passageId?: string;
  /** True when fresh questions ran out and a seen one had to be used. */
  reused: boolean;
}

export function pickSection({ bank, pool, plan, answers, seen, seed }: PickInput): PickedSection {
  const target = answers.length === 0 ? 0 : estimate(answers).mean;
  const random = seededRandom(seed);
  if (plan.type === 'rc') return pickPassage(bank, pool, target, seen, random);

  const all = shuffled([...bank.items.values()].filter((i) => i.pool === pool && i.type === plan.type), random);
  const picked: Item[] = [];
  let reused = false;
  for (const offset of spread(plan.count, answers.length === 0)) {
    const open = all.filter((i) => !picked.includes(i));
    const fresh = open.filter((i) => !seen.has(i.id));
    if (fresh.length === 0) reused = true;
    const from = fresh.length > 0 ? fresh : open;
    // Distance decides; a skill already in the section costs a little, so a section mixes skills.
    const cost = (i: Item) => Math.abs(i.b - (target + offset)) + picked.filter((p) => p.skill === i.skill).length * 0.3
      + (i.target && picked.some((p) => p.target === i.target) ? 5 : 0);
    const best = from.reduce<Item | null>((b, i) => (b === null || cost(i) < cost(b) ? i : b), null);
    if (!best) throw new Error(`no ${plan.type} questions in pool ${pool}`);
    picked.push(best);
  }
  return { itemIds: picked.sort((x, y) => x.b - y.b).map((i) => i.id), reused };
}

function pickPassage(bank: Bank, pool: Pool, target: number, seen: ReadonlySet<string>, random: () => number): PickedSection {
  const all = shuffled([...bank.passages.values()].filter((p) => p.pool === pool), random);
  const fresh = all.filter((p) => !seen.has(p.id));
  const from = fresh.length > 0 ? fresh : all;
  const level = (p: Passage) => bank.items.get(p.itemIds[0])?.b ?? 0;
  const best = from.reduce<Passage | null>((b, p) => (b === null || Math.abs(level(p) - target) < Math.abs(level(b) - target) ? p : b), null);
  if (!best) throw new Error(`no passages in pool ${pool}`);
  return { itemIds: best.itemIds, passageId: best.id, reused: fresh.length === 0 };
}

/**
 * The one fixed test everybody gets: the same questions in the same order.
 * Ids decide the order, so a bank must hold exactly one set in the 'fixed' pool.
 */
export function fixedSections(bank: Bank, pool: Pool): PickedSection[] {
  const byType = (type: QuestionType) =>
    [...bank.items.values()].filter((i) => i.pool === pool && i.type === type).sort((a, b) => (a.id < b.id ? -1 : 1));
  const passage = [...bank.passages.values()].filter((p) => p.pool === pool).sort((a, b) => Math.abs(a.level - 3) - Math.abs(b.level - 3) || (a.id < b.id ? -1 : 1))[0];
  const queues = { sc: everyLevel(byType('sc')), rs: everyLevel(byType('rs')) };
  return EXAM_SECTIONS.map((plan) => {
    if (plan.type === 'rc') {
      if (!passage) throw new Error(`no passage in pool ${pool}`);
      return { itemIds: passage.itemIds, passageId: passage.id, reused: false };
    }
    const itemIds = queues[plan.type].splice(0, plan.count).sort((x, y) => x.b - y.b).map((i) => i.id);
    if (itemIds.length < plan.count) throw new Error(`fixed test is short of ${plan.type}`);
    return { itemIds, reused: false };
  });
}

/** One of each level in turn, so every fixed section covers easy to hard. */
function everyLevel(items: Item[]): Item[] {
  const levels = [3, 1, 5, 2, 4].map((lv) => items.filter((i) => i.level === lv));
  const out: Item[] = [];
  for (let round = 0; out.length < items.length; round++) for (const l of levels) if (l[round]) out.push(l[round]);
  return out;
}
