/**
 * Daily Quest planner: a ~5 minute session over ONE lesson's words (the practice
 * PATCH records word memory for the session's own lesson only). Pure: callers
 * pass `today` (UTC ISO day) and a seed.
 */
import type { Language } from '@/shared/types/game';
import { mulberry32, fnv1aHash } from '@/lib/rng/seededRandom';
import { withBlank } from '@/lib/education/vocabFocus';
import { lessonWordKey } from '@/lib/education/recordWordReviews';
import { STRENGTHS, type ReviewKind, type Strength } from '@/lib/education/wordMemory';
import { canFill, decoyLetters } from './questLetters';

export const QUEST_NEW_WORDS = 2;
export const QUEST_DUE_CAP = 8;
export const QUEST_TASK_BUDGET = 16;
export const QUEST_MIN_TASKS = 4;
export const QUEST_MAX_REQUEUES = 5;
const REQUEUE_GAPS = [3, 4, 5];
const SEARCH_NODES = 20_000;

export type QuestTaskType = 'meaning' | 'detective' | 'fill';
export type QuestWordSource = 'new' | 'due' | 'weak' | 'extra';

/** recognise the meaning → meaning from context → spell it into the sentence. */
const LADDER: readonly QuestTaskType[] = ['meaning', 'detective', 'fill'];
export const QUEST_TASK_KIND: Record<QuestTaskType, ReviewKind> = { meaning: 'recognise', detective: 'context', fill: 'spell' };

export interface QuestLessonWord {
  word: string;
  definition?: string;
  example?: string;
}

export interface QuestMemoryWord {
  word: string;
  strength: Strength;
  nextReviewDate: string;
}

export interface QuestTask {
  id: string;
  type: QuestTaskType;
  word: string;
  source: QuestWordSource;
  definition: string | null;
  /** The example with the word as `___`; null when the word has no usable example. */
  sentence: string | null;
  /** meaning/detective: the word's definition plus two other lesson definitions. */
  options: string[];
  answerIndex: number;
  /** fill: two letters from other lesson words. */
  decoys: string[];
  retry: number;
}

export interface QuestWord {
  word: string;
  source: QuestWordSource;
  before: Strength;
}

export interface QuestPlan {
  lessonId: string;
  language: Language;
  words: QuestWord[];
  tasks: QuestTask[];
}

export interface QuestInput {
  lesson: { id: string; language: Language; words: readonly QuestLessonWord[] };
  memory: readonly QuestMemoryWord[];
  today: string;
  seed: number;
}

interface Candidate {
  word: string;
  definition: string | null;
  sentence: string | null;
  strength: Strength;
  nextReviewDate: string | null;
}

const clean = (s: unknown) => (typeof s === 'string' ? s.trim() : '');
const rank = (s: Strength) => STRENGTHS.indexOf(s);
const isDueOn = (nextReviewDate: string | null, today: string) => nextReviewDate !== null && nextReviewDate <= today;

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startRung(s: Strength): number {
  if (s === 'seed' || s === 'sprout') return 0;
  return s === 'plant' ? 1 : 2;
}

export function planQuest({ lesson, memory, today, seed }: QuestInput): QuestPlan {
  const key = (w: string) => lessonWordKey(w, lesson.language);
  const rand = mulberry32(seed ^ fnv1aHash(lesson.id));
  const memByKey = new Map(memory.map((m) => [key(m.word), m]));

  const seen = new Set<string>();
  const all: Candidate[] = [];
  for (const raw of lesson.words) {
    const word = clean(raw?.word);
    const k = word && key(word);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    const m = memByKey.get(k);
    all.push({
      word,
      definition: clean(raw.definition) || null,
      sentence: withBlank(raw.example, word),
      strength: m?.strength ?? 'seed',
      nextReviewDate: m?.nextReviewDate ?? null,
    });
  }

  const definitions = [...new Map(all.filter((c) => c.definition).map((c) => [c.definition!.toLowerCase(), c.definition!])).values()];
  const othersOf = (c: Candidate) => definitions.filter((d) => d.toLowerCase() !== c.definition?.toLowerCase());
  const lettersFrom = (c: Candidate) => all.filter((o) => o !== c).map((o) => o.word);

  const ladderFor = (c: Candidate): QuestTaskType[] => {
    const choice = !!c.definition && othersOf(c).length >= 2;
    const ok: Record<QuestTaskType, boolean> = { meaning: choice, detective: choice && !!c.sentence, fill: canFill(c.word) };
    const start = startRung(c.strength);
    const up = LADDER.slice(start).filter((t) => ok[t]);
    if (up.length) return up;
    const below = LADDER.slice(0, start).reverse().find((t) => ok[t]);
    return below ? [below] : [];
  };

  let n = 0;
  const makeTask = (c: Candidate, type: QuestTaskType, source: QuestWordSource): QuestTask => {
    const base = { id: `q${n++}-${type}-${c.word}`, type, word: c.word, source, definition: c.definition, sentence: c.sentence, retry: 0 };
    if (type === 'fill') return { ...base, options: [], answerIndex: -1, decoys: decoyLetters(c.word, lettersFrom(c), 2, rand) };
    const options = shuffle([c.definition!, ...shuffle(othersOf(c), rand).slice(0, 2)], rand);
    return { ...base, options, answerIndex: options.indexOf(c.definition!), decoys: [] };
  };

  const fresh = all.filter((c) => c.nextReviewDate === null);
  const freshFirst = [...fresh].sort((a, b) => ladderFor(b).length - ladderFor(a).length);
  const byWeakness = (a: Candidate, b: Candidate) => rank(a.strength) - rank(b.strength) || a.nextReviewDate!.localeCompare(b.nextReviewDate!);
  const seenWords = all.filter((c) => c.nextReviewDate !== null);
  const due = seenWords.filter((c) => isDueOn(c.nextReviewDate, today)).sort(byWeakness).slice(0, QUEST_DUE_CAP);
  const weak = seenWords.filter((c) => !isDueOn(c.nextReviewDate, today) && rank(c.strength) <= rank('plant')).sort(byWeakness);

  const words: QuestWord[] = [];
  const ladders: QuestTask[][] = [];
  const picked = new Set<Candidate>();
  let budget = QUEST_TASK_BUDGET;
  const take = (c: Candidate, source: QuestWordSource, topOnly = false) => {
    if (picked.has(c)) return;
    let ladder = ladderFor(c);
    if (topOnly || ladder.length > budget) ladder = ladder.slice(-1);
    if (ladder.length === 0 || ladder.length > budget) return;
    picked.add(c);
    budget -= ladder.length;
    words.push({ word: c.word, source, before: c.strength });
    ladders.push(ladder.map((type) => makeTask(c, type, source)));
  };

  freshFirst.slice(0, QUEST_NEW_WORDS).forEach((c) => take(c, 'new'));
  due.forEach((c) => take(c, 'due'));
  weak.forEach((c) => take(c, 'weak'));
  // A nearly-finished lesson still gets a real quest: top up with unmet, then strong words.
  const extras = [...freshFirst, ...seenWords.filter((c) => !isDueOn(c.nextReviewDate, today)).sort((a, b) => a.nextReviewDate!.localeCompare(b.nextReviewDate!))];
  for (const c of extras) {
    if (QUEST_TASK_BUDGET - budget >= QUEST_MIN_TASKS) break;
    take(c, 'extra', true);
  }

  return { lessonId: lesson.id, language: lesson.language, words, tasks: interleave(ladders) };
}

type Clash = (a: QuestTask | undefined, b: QuestTask) => boolean;
const wordClash: Clash = (a, b) => !!a && a.word === b.word;
const anyClash: Clash = (a, b) => !!a && (a.word === b.word || a.type === b.type);
const WORD_REPEAT_COST = 100;
const stepCost = (a: QuestTask | undefined, b: QuestTask) =>
  !a ? 0 : (a.word === b.word ? WORD_REPEAT_COST : 0) + (a.type === b.type ? 1 : 0);

/**
 * Each word keeps its ladder order. Branch and bound over the orders: a word
 * twice in a row costs far more than a task type twice in a row, so neighbours
 * differ in word always and in type whenever some order allows it.
 */
function interleave(ladders: QuestTask[][]): QuestTask[] {
  const total = ladders.reduce((s, l) => s + l.length, 0);
  const pos = ladders.map(() => 0);
  const out: QuestTask[] = [];
  let best: QuestTask[] = ladders.flat();
  let bestCost = Infinity;
  let nodes = SEARCH_NODES;
  const step = (cost: number) => {
    if (cost >= bestCost || nodes-- <= 0) return;
    if (out.length === total) {
      best = out.slice();
      bestCost = cost;
      return;
    }
    const prev = out[out.length - 1];
    const moves = ladders
      .map((l, i) => ({ i, left: l.length - pos[i], inc: pos[i] < l.length ? stepCost(prev, l[pos[i]]) : 0 }))
      .filter((m) => m.left > 0)
      .sort((a, b) => a.inc - b.inc || b.left - a.left || a.i - b.i);
    for (const { i, inc } of moves) {
      out.push(ladders[i][pos[i]++]);
      step(cost + inc);
      pos[i]--;
      out.pop();
      if (bestCost === 0) return;
    }
  };
  step(0);
  return best;
}

/** A missed task comes back 3-5 tasks later (end of quest when fewer remain), once, up to the quest cap. */
export function requeueWrong(tasks: readonly QuestTask[], at: number, requeuesSoFar: number): QuestTask[] {
  const task = tasks[at];
  if (!task || task.retry >= 1 || requeuesSoFar >= QUEST_MAX_REQUEUES) return tasks as QuestTask[];
  const len = task.options.length;
  const copy: QuestTask = {
    ...task,
    id: `${task.id}~r`,
    retry: task.retry + 1,
    options: len ? [...task.options.slice(1), task.options[0]] : [],
    answerIndex: len ? (task.answerIndex + len - 1) % len : -1,
  };
  const slots = REQUEUE_GAPS.map((g) => at + g).filter((p) => p <= tasks.length);
  const fits = (clash: Clash) => slots.find((p) => !clash(tasks[p - 1], copy) && !(tasks[p] && clash(copy, tasks[p])));
  const pos = slots.length ? fits(anyClash) ?? fits(wordClash) ?? slots[0] : tasks.length;
  return [...tasks.slice(0, pos), copy, ...tasks.slice(pos)];
}

/**
 * Fill-the-sentence credit. A clean build is spelling; any hint drops it to
 * recognising (counts as seen, no strength gain, short interval); hinting every
 * letter is not an answer.
 */
export function fillAnswer({ correct, hintsUsed, revealedAll }: { correct: boolean; hintsUsed: number; revealedAll: boolean }): {
  correct: boolean;
  kind: ReviewKind;
} {
  if (revealedAll) return { correct: false, kind: 'spell' };
  return { correct, kind: hintsUsed > 0 ? 'recognise' : 'spell' };
}

interface MemoryDay {
  lessonId: string;
  word: string;
  nextReviewDate: string;
}

export function questDueCount(lessonId: string, memory: readonly MemoryDay[], today: string): number {
  return memory.filter((m) => m.lessonId === lessonId && isDueOn(m.nextReviewDate, today)).length;
}

/** The quest's lesson: the preferred one when the student has it, else most due words, then most unmet words. */
export function pickQuestLesson(
  lessons: ReadonlyArray<{ id: string; wordCount: number }>,
  memory: readonly MemoryDay[],
  today: string,
  preferred?: string | null,
): string | null {
  const usable = lessons.filter((l) => l.wordCount > 0);
  if (preferred && usable.some((l) => l.id === preferred)) return preferred;
  let best: string | null = null;
  let bestScore: [number, number] = [-1, -1];
  for (const l of usable) {
    const score: [number, number] = [questDueCount(l.id, memory, today), l.wordCount - memory.filter((m) => m.lessonId === l.id).length];
    if (score[0] > bestScore[0] || (score[0] === bestScore[0] && score[1] > bestScore[1])) {
      best = l.id;
      bestScore = score;
    }
  }
  return best;
}

/** Each quest word's stage from the memory read after the quest (a word with no row is still a seed). */
export function questAfterStrengths(
  plan: Pick<QuestPlan, 'lessonId' | 'language' | 'words'>,
  memory: ReadonlyArray<{ lessonId: string; word: string; strength: Strength }>,
): Record<string, Strength> {
  const key = (w: string) => lessonWordKey(w, plan.language);
  const byKey = new Map(memory.filter((m) => m.lessonId === plan.lessonId).map((m) => [key(m.word), m.strength]));
  return Object.fromEntries(plan.words.map((w) => [w.word, byKey.get(key(w.word)) ?? 'seed']));
}
