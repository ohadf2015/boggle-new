/** Turns stored questions into items, and items into what a browser may see. */
import { seededRandom, shuffled } from './random';
import {
  SKILLS, type Bank, type Item, type Level, type Passage, type PublicItem, type PublicPassage, type RawEntry,
  type RawQuestion, type ReviewedItem, type Skill,
} from './types';

/** Writer's level to difficulty. Guesses until `exam_answers` holds enough real answers. */
export const LEVEL_DIFFICULTY: Record<Level, number> = { 1: -1.6, 2: -0.8, 3: 0, 4: 0.8, 5: 1.6 };
export const LEVEL_DIFFICULTY_SD = 0.5;
const DISCRIMINATION = { sc: 1, rs: 1, rc: 0.85 } as const;

/** Everything wrong with an entry, in words. Empty = fine. */
export function entryProblems(entry: RawEntry): string[] {
  const out: string[] = [];
  const check = (q: RawQuestion, type: RawEntry['t']) => {
    const say = (m: string) => out.push(`${q.id}: ${m}`);
    if (!q.id) say('no id');
    if (!(SKILLS[type] as readonly string[]).includes(q.sk)) say(`unknown skill ${q.sk}`);
    if (!Array.isArray(q.o) || q.o.length !== 4) say('needs four options');
    else if (new Set(q.o.map((o) => o.trim().toLowerCase())).size !== 4) say('repeated option');
    if (!q.q?.trim()) say('no question text');
    if (type === 'sc' && (q.q?.match(/____/g) ?? []).length !== 1) say('needs exactly one blank');
    if (!/[\u0590-\u05ff]/.test(q.he ?? '')) say('no Hebrew explanation');
  };
  if (![1, 2, 3, 4, 5].includes(entry.lv)) out.push(`${entry.id}: bad level`);
  if (!['exam', 'fixed', 'practice', 'sample'].includes(entry.pool)) out.push(`${entry.id}: bad pool`);
  if (entry.t === 'rc') {
    if (!entry.title || !entry.text) out.push(`${entry.id}: no passage`);
    if (entry.qs?.length !== 5) out.push(`${entry.id}: needs five questions`);
    for (const q of entry.qs ?? []) check(q, 'rc');
  } else if (entry.t === 'sc' || entry.t === 'rs') check(entry, entry.t);
  else out.push('unknown question type');
  return out;
}

export function buildBank(entries: readonly RawEntry[], source: Bank['source']): Bank {
  const items = new Map<string, Item>();
  const passages = new Map<string, Passage>();
  const add = (q: RawQuestion, entry: RawEntry, passageId?: string) => {
    items.set(q.id, {
      id: q.id, type: entry.t, pool: entry.pool, level: entry.lv, skill: q.sk as Skill, stem: q.q, options: q.o,
      explanation: q.he, target: q.w, passageId, b: LEVEL_DIFFICULTY[entry.lv], bSd: LEVEL_DIFFICULTY_SD,
      a: DISCRIMINATION[entry.t],
    });
  };
  for (const entry of entries) {
    if (entryProblems(entry).length > 0) continue;
    if (entry.t === 'rc') {
      passages.set(entry.id, { id: entry.id, pool: entry.pool, level: entry.lv, title: entry.title, text: entry.text, itemIds: entry.qs.map((q) => q.id) });
      for (const q of entry.qs) add(q, entry, entry.id);
    } else add(entry, entry);
  }
  return { items, passages, source };
}

/** Shown position -> stored position. Fixed per sitting and question, so a reload keeps the order. */
export const optionOrder = (item: Item, seed: string): number[] =>
  shuffled([0, 1, 2, 3], seededRandom(`${seed}:${item.id}`));

export const toPublicItem = (item: Item, seed: string): PublicItem => ({
  id: item.id, type: item.type, stem: item.stem, options: optionOrder(item, seed).map((i) => item.options[i]),
});

export const toPublicPassage = ({ id, title, text }: Passage): PublicPassage => ({ id, title, text });

export const isShownChoiceCorrect = (item: Item, seed: string, shown: number | null): boolean =>
  shown !== null && optionOrder(item, seed)[shown] === 0;

export const toReviewedItem = (item: Item, seed: string, chosen: number | null): ReviewedItem => ({
  ...toPublicItem(item, seed), chosen, correctIndex: optionOrder(item, seed).indexOf(0), explanation: item.explanation, skill: item.skill,
});
