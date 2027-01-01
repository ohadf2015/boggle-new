/** One sitting of the practice exam as plain data: start, hand in a section, finish. */
import { fixedSections, pickSection, type PickedSection } from './assemble';
import { isShownChoiceCorrect, toPublicItem, toPublicPassage, toReviewedItem } from './bank';
import { predict, percentCorrect, START_BASELINE_LINK, START_LINK, type Link } from './predict';
import { EXAM_SECTIONS } from './shape';
import type { Bank, Pool, Prediction, PublicItem, PublicPassage, QuestionType, ReviewedItem, ScoredAnswer } from './types';

export type ExamKind = 'adaptive' | 'fixed';
/** Slack for a slow connection. Anything later is not counted. */
export const LATE_GRACE_MS = 20_000;

export interface SectionState {
  type: QuestionType;
  itemIds: string[];
  passageId?: string;
  seconds: number;
  /** Null until the student opens the section: the clock runs per section. */
  startedAt: string | null;
  submittedAt: string | null;
  /** Shown option position per question, null = left blank. */
  answers: Record<string, number | null>;
  late: boolean;
}

export interface ExamState {
  seed: string;
  kind: ExamKind;
  sections: SectionState[];
  current: number;
  /** A question had been seen before: the result is shown but never counted as evidence. */
  reused: boolean;
}

export interface PublicSection {
  index: number;
  total: number;
  type: QuestionType;
  seconds: number;
  secondsLeft: number;
  items: PublicItem[];
  passage: PublicPassage | null;
}

/** The pool a sitting draws from; the demo set has one pool for everything. */
export const poolFor = (bank: Bank, kind: ExamKind | 'practice'): Pool =>
  bank.source === 'sample' ? 'sample' : kind === 'adaptive' ? 'exam' : kind;

const toState = (picked: PickedSection, index: number): SectionState => ({
  type: EXAM_SECTIONS[index].type, itemIds: picked.itemIds, passageId: picked.passageId, seconds: EXAM_SECTIONS[index].seconds,
  startedAt: null, submittedAt: null, answers: {}, late: false,
});

function nextAdaptive(bank: Bank, state: Omit<ExamState, 'current'>, seen: ReadonlySet<string>): { section: SectionState; reused: boolean } {
  const index = state.sections.length;
  const used = new Set(seen);
  for (const s of state.sections) {
    s.itemIds.forEach((id) => used.add(id));
    if (s.passageId) used.add(s.passageId);
  }
  const picked = pickSection({
    bank, pool: poolFor(bank, 'adaptive'), plan: EXAM_SECTIONS[index], answers: scoredAnswers(bank, state), seen: used, seed: `${state.seed}:${index}`,
  });
  return { section: toState(picked, index), reused: picked.reused };
}

export function startExam(bank: Bank, kind: ExamKind, seed: string, seen: ReadonlySet<string>): ExamState {
  if (kind === 'fixed') {
    return { seed, kind, sections: fixedSections(bank, poolFor(bank, 'fixed')).map(toState), current: 0, reused: false };
  }
  const base = { seed, kind, sections: [] as SectionState[], reused: false };
  const { section, reused } = nextAdaptive(bank, base, seen);
  return { ...base, sections: [section], current: 0, reused };
}

export const isFinished = (state: ExamState): boolean => state.current >= EXAM_SECTIONS.length;

export const deadline = (s: SectionState): number => (s.startedAt ? Date.parse(s.startedAt) + s.seconds * 1000 : Infinity);

/** Opens the current section, which starts its clock. Opening it again keeps the first start time. */
export function openSection(state: ExamState, nowMs: number): ExamState {
  if (isFinished(state) || state.sections[state.current].startedAt) return state;
  const sections = state.sections.map((s, i) => (i === state.current ? { ...s, startedAt: new Date(nowMs).toISOString() } : s));
  return { ...state, sections };
}

export function publicSection(bank: Bank, state: ExamState, nowMs: number): PublicSection | null {
  if (isFinished(state)) return null;
  const s = state.sections[state.current];
  const passage = s.passageId ? bank.passages.get(s.passageId) : undefined;
  const left = s.startedAt ? Math.round((deadline(s) - nowMs) / 1000) : s.seconds;
  return {
    index: state.current, total: EXAM_SECTIONS.length, type: s.type, seconds: s.seconds, secondsLeft: Math.max(0, Math.min(s.seconds, left)),
    items: s.itemIds.map((id) => toPublicItem(bank.items.get(id)!, state.seed)), passage: passage ? toPublicPassage(passage) : null,
  };
}

/** Takes the section's answers, marks them against the clock and picks the next section. */
export function submitSection(
  bank: Bank, state: ExamState, given: Record<string, unknown>, nowMs: number, seen: ReadonlySet<string>,
): ExamState {
  if (isFinished(state)) throw new Error('exam is finished');
  const open = state.sections[state.current];
  if (!open.startedAt) throw new Error('section was never opened');
  const late = nowMs > deadline(open) + LATE_GRACE_MS;
  const answers: Record<string, number | null> = {};
  for (const id of open.itemIds) {
    const value = given[id];
    answers[id] = !late && typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 3 ? value : null;
  }
  const sections = state.sections.map((s, i) => (i === state.current ? { ...s, answers, late, submittedAt: new Date(nowMs).toISOString() } : s));
  const next = { ...state, sections, current: state.current + 1 };
  if (next.kind === 'fixed' || next.current >= EXAM_SECTIONS.length) return next;
  const { section, reused } = nextAdaptive(bank, next, seen);
  return { ...next, sections: [...sections, section], reused: next.reused || reused };
}

/** Blank answers count as wrong, as on the real exam. */
export function scoredAnswers(bank: Bank, state: Pick<ExamState, 'sections' | 'seed'>): ScoredAnswer[] {
  return state.sections.filter((s) => s.submittedAt).flatMap((s) => s.itemIds.map((id) => {
    const item = bank.items.get(id)!;
    return { item, correct: isShownChoiceCorrect(item, state.seed, s.answers[id] ?? null) };
  }));
}

export interface ExamResult {
  prediction: Prediction;
  correct: number;
  total: number;
  review: { type: QuestionType; late: boolean; passage: PublicPassage | null; items: ReviewedItem[] }[];
}

export function examResult(bank: Bank, state: ExamState, link: Link = START_LINK, baselineLink: Link = START_BASELINE_LINK): ExamResult {
  if (!isFinished(state)) throw new Error('exam is not finished');
  const answers = scoredAnswers(bank, state);
  return {
    prediction: predict(answers, state.kind, link, baselineLink),
    correct: Math.round(percentCorrect(answers) * answers.length),
    total: answers.length,
    review: state.sections.map((s) => ({
      type: s.type, late: s.late, passage: s.passageId ? toPublicPassage(bank.passages.get(s.passageId)!) : null,
      items: s.itemIds.map((id) => toReviewedItem(bank.items.get(id)!, state.seed, s.answers[id] ?? null)),
    })),
  };
}
