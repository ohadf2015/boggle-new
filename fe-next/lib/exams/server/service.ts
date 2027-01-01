/** What the exam routes do, apart from HTTP. Takes the store, so tests run it on a fake one. */
import sample from '../data/sample.json';
import { accuracyReport, type AccuracyReport } from '../accuracy';
import { buildBank, toPublicItem, toPublicPassage } from '../bank';
import { memoryKey, nextPractice, reviewAnswer, skillProfile, type SkillEstimate } from '../practice';
import { SCALE_MAX, SCALE_MIN, START_LINK } from '../predict';
import {
  examResult, isFinished, openSection, poolFor, publicSection, startExam, submitSection, scoredAnswers,
  type ExamKind, type ExamResult, type ExamState, type PublicSection,
} from '../session';
import type { Bank, PublicItem, PublicPassage, QuestionType, RawEntry, Skill } from '../types';
import type { ExamStore, ModelRow, SessionRow } from './store';

export class ExamRequestError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

const BANK_TTL_MS = 10 * 60_000;
/** With fewer entries than this the stored bank can't make one exam, so the demo set is used. */
const MIN_ENTRIES = 40;
let cached: { bank: Bank; model: ModelRow | null; at: number } | null = null;
export const resetBankCache = () => { cached = null; };

async function load(store: ExamStore, nowMs: number): Promise<{ bank: Bank; model: ModelRow | null }> {
  if (cached && nowMs - cached.at < BANK_TTL_MS) return cached;
  const [entries, model] = await Promise.all([store.bankEntries(), store.activeModel()]);
  const full = entries.length >= MIN_ENTRIES;
  const bank = buildBank(full ? entries : (sample as RawEntry[]), full ? 'full' : 'sample');
  for (const [id, d] of Object.entries(model?.difficulties ?? {})) {
    const item = bank.items.get(id);
    if (item) { item.b = d.b; item.bSd = d.bSd; }
  }
  // A short demo answer is not kept for ten minutes: the import may be running.
  cached = { bank, model, at: full ? nowMs : nowMs - BANK_TTL_MS + 30_000 };
  return cached;
}

export const israelDay = (nowMs: number): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(nowMs);

/** Every question this student was ever shown in an exam. */
function seenIn(sessions: readonly SessionRow[]): Set<string> {
  const seen = new Set<string>();
  for (const { state } of sessions) for (const s of state.sections) {
    s.itemIds.forEach((id) => seen.add(id));
    if (s.passageId) seen.add(s.passageId);
  }
  return seen;
}

/** A bank re-import can drop a question; a sitting that holds it can't go on. */
const stillWhole = (bank: Bank, state: ExamState) =>
  state.sections.every((s) => s.itemIds.every((id) => bank.items.has(id)) && (!s.passageId || bank.passages.has(s.passageId)));

export interface ExamView {
  id: string;
  kind: ExamKind;
  opened: boolean;
  section: PublicSection | null;
  result: (ExamResult & { countable: boolean }) | null;
}

function view(bank: Bank, model: ModelRow | null, row: SessionRow, nowMs: number): ExamView {
  const done = isFinished(row.state);
  const section = publicSection(bank, row.state, nowMs);
  const opened = !done && row.state.sections[row.state.current].startedAt !== null;
  return {
    id: row.id, kind: row.kind, opened,
    // Before the clock runs the browser gets the section's shape, not its questions.
    section: section && !opened ? { ...section, items: [], passage: null } : section,
    result: done ? { ...examResult(bank, row.state, model?.link, model?.baselineLink), countable: isCountable(bank, row.state) } : null,
  };
}

/** Only a full sitting, on the clock, on fresh questions, from the real bank, is evidence about the prediction. */
export function isCountable(bank: Bank, state: ExamState): boolean {
  const blanks = state.sections.flatMap((s) => Object.values(s.answers)).filter((a) => a === null).length;
  return bank.source === 'full' && !state.reused && state.sections.every((s) => !s.late) && blanks <= 5;
}

export async function startOrResume(store: ExamStore, playerId: string, kind: ExamKind, seed: string, nowMs: number): Promise<ExamView> {
  const { bank, model } = await load(store, nowMs);
  const sessions = await store.sessions(playerId);
  const open = sessions.find((s) => !s.finishedAt);
  if (open) {
    if (stillWhole(bank, open.state)) return view(bank, model, open, nowMs);
    await store.saveSession(playerId, open, open.state, { abandoned: true });
  }
  if (kind === 'fixed' && sessions.some((s) => s.kind === 'fixed')) throw new ExamRequestError(409, 'fixed_already_taken');
  const created = await store.createSession(playerId, kind, startExam(bank, kind, seed, seenIn(sessions)));
  if (created === 'conflict') throw new ExamRequestError(409, 'already_open');
  return view(bank, model, created, nowMs);
}

async function findSession(store: ExamStore, playerId: string, id: string): Promise<{ row: SessionRow; all: SessionRow[] }> {
  const all = await store.sessions(playerId);
  const row = all.find((s) => s.id === id);
  if (!row) throw new ExamRequestError(404, 'not_found');
  return { row, all };
}

export async function readExam(store: ExamStore, playerId: string, id: string, nowMs: number): Promise<ExamView> {
  const { bank, model } = await load(store, nowMs);
  const { row } = await findSession(store, playerId, id);
  if (!stillWhole(bank, row.state)) throw new ExamRequestError(410, 'questions_changed');
  const shown = view(bank, model, row, nowMs);
  if (!shown.result) return shown;
  // The stored prediction stands, even after the model behind it has moved on.
  const stored = (await store.predictions(playerId)).find((p) => p.sessionId === id);
  if (stored) return { ...shown, result: { ...shown.result, prediction: { ...shown.result.prediction, ...pickPrediction(stored) } } };
  // The exam closed but the prediction never landed: keep it now.
  await keepPrediction(store, playerId, bank, model, row);
  return shown;
}
function keepPrediction(store: ExamStore, playerId: string, bank: Bank, model: ModelRow | null, row: SessionRow): Promise<void> {
  const { prediction, correct, total } = examResult(bank, row.state, model?.link, model?.baselineLink);
  return store.savePrediction(playerId, row.id, row.kind, prediction, { correct, total, countable: isCountable(bank, row.state) });
}
const pickPrediction = (p: { modelVersion: string; point: number; low: number; high: number; baseline: number | null }) =>
  ({ modelVersion: p.modelVersion, point: p.point, low: p.low, high: p.high, baseline: p.baseline });

export async function openExamSection(store: ExamStore, playerId: string, id: string, nowMs: number): Promise<ExamView> {
  const { bank, model } = await load(store, nowMs);
  const { row } = await findSession(store, playerId, id);
  if (!stillWhole(bank, row.state)) throw new ExamRequestError(410, 'questions_changed');
  const state = openSection(row.state, nowMs);
  if (state !== row.state && !(await store.saveSession(playerId, row, state, {}))) throw new ExamRequestError(409, 'changed_elsewhere');
  return view(bank, model, { ...row, state }, nowMs);
}

export async function submitExamSection(
  store: ExamStore, playerId: string, id: string, section: number, answers: Record<string, unknown>, nowMs: number,
): Promise<ExamView> {
  const { bank, model } = await load(store, nowMs);
  const { row, all } = await findSession(store, playerId, id);
  if (!stillWhole(bank, row.state)) throw new ExamRequestError(410, 'questions_changed');
  // Sent twice after a lost reply: the first one counted, show where the exam stands.
  if (isFinished(row.state) || section < row.state.current) return readExam(store, playerId, id, nowMs);
  if (section !== row.state.current || !row.state.sections[row.state.current].startedAt) throw new ExamRequestError(409, 'wrong_section');
  const state = submitSection(bank, row.state, answers, nowMs, seenIn(all));
  const finished = isFinished(state);
  if (!(await store.saveSession(playerId, row, state, { finished }))) throw new ExamRequestError(409, 'changed_elsewhere');
  if (finished) {
    await keepPrediction(store, playerId, bank, model, { ...row, state });
    await store.addAnswers(playerId, id, scoredAnswers(bank, state).map((a) => ({ itemId: a.item.id, correct: a.correct })));
  }
  return view(bank, model, { ...row, state }, nowMs);
}

export async function abandonExam(store: ExamStore, playerId: string, id: string): Promise<void> {
  const { row } = await findSession(store, playerId, id);
  if (row.kind === 'fixed') throw new ExamRequestError(409, 'fixed_cannot_restart');
  if (!row.finishedAt) await store.saveSession(playerId, row, row.state, { abandoned: true });
}

export interface PracticeView {
  items: PublicItem[];
  passage: PublicPassage | null;
  reason: 'review' | 'weak' | 'mixed';
  skill: Skill;
}

export async function practiceNext(
  store: ExamStore, playerId: string, opts: { only?: QuestionType; recent: readonly string[]; seed: string }, nowMs: number,
): Promise<PracticeView | null> {
  const { bank } = await load(store, nowMs);
  const [past, memory] = await Promise.all([store.answers(playerId), store.memory(playerId)]);
  const pick = nextPractice({
    bank, pool: poolFor(bank, 'practice'), past, memory, today: israelDay(nowMs), seed: opts.seed, only: opts.only, recent: new Set(opts.recent),
  });
  if (!pick) return null;
  const passage = pick.passageId ? bank.passages.get(pick.passageId)! : null;
  return {
    items: pick.itemIds.map((id) => toPublicItem(bank.items.get(id)!, opts.seed)),
    passage: passage && toPublicPassage(passage), reason: pick.reason, skill: pick.skill,
  };
}

export interface PracticeVerdict {
  correct: boolean;
  /** The right option's text: the browser knows options only in its own order. */
  answer: string;
  explanation: string;
  nextReview: string | null;
}

export async function practiceAnswer(store: ExamStore, playerId: string, itemId: string, chosen: string, nowMs: number): Promise<PracticeVerdict> {
  const { bank } = await load(store, nowMs);
  const item = bank.items.get(itemId);
  // Exam questions never open here, or practice would hand out their keys.
  if (!item || item.pool !== poolFor(bank, 'practice')) throw new ExamRequestError(404, 'not_found');
  if (!item.options.includes(chosen)) throw new ExamRequestError(400, 'bad_choice');
  const correct = chosen === item.options[0];
  const key = memoryKey(item);
  const next = reviewAnswer((await store.memory(playerId)).get(key) ?? null, correct, israelDay(nowMs));
  await store.addAnswers(playerId, null, [{ itemId, correct }]);
  if (next) await store.saveMemory(playerId, key, next);
  return { correct, answer: item.options[0], explanation: item.explanation, nextReview: next?.nextReviewDate ?? null };
}

export interface Overview {
  source: Bank['source'];
  questions: number;
  open: { id: string; kind: ExamKind; section: number } | null;
  fixedTaken: boolean;
  results: { id: string; kind: ExamKind; at: string; point: number; low: number; high: number; baseline: number | null; correct: number; total: number }[];
  practice: { answered: number; skills: SkillEstimate[]; due: number };
  scores: { id: string; examDate: string; score: number }[];
}

export async function overview(store: ExamStore, playerId: string, nowMs: number): Promise<Overview> {
  const { bank } = await load(store, nowMs);
  const [sessions, predictions, past, memory, scores] = await Promise.all([
    store.sessions(playerId), store.predictions(playerId), store.answers(playerId), store.memory(playerId), store.scores(playerId),
  ]);
  const open = sessions.find((s) => !s.finishedAt);
  const today = israelDay(nowMs);
  const { answered, skills } = skillProfile(bank, past);
  return {
    source: bank.source, questions: bank.items.size,
    open: open ? { id: open.id, kind: open.kind, section: open.state.current } : null,
    fixedTaken: sessions.some((s) => s.kind === 'fixed' && s.finishedAt),
    results: predictions.map((p) => ({ id: p.sessionId, kind: p.kind, at: p.createdAt, point: p.point, low: p.low, high: p.high, baseline: p.baseline, correct: p.correct, total: p.total })),
    practice: { answered, skills, due: [...memory.values()].filter((m) => m.nextReviewDate <= today && m.lastReviewDate < today).length },
    scores: scores.map(({ id, examDate, score }) => ({ id, examDate, score })),
  };
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TWO_YEARS_MS = 2 * 365 * 86_400_000;

export async function reportScore(store: ExamStore, playerId: string, body: { examDate?: unknown; score?: unknown; consent?: unknown }, nowMs: number): Promise<void> {
  const { examDate, score, consent } = body;
  if (typeof score !== 'number' || !Number.isInteger(score) || score < SCALE_MIN || score > SCALE_MAX) throw new ExamRequestError(400, 'bad_score');
  const at = typeof examDate === 'string' && DAY.test(examDate) ? Date.parse(`${examDate}T00:00:00Z`) : NaN;
  if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== examDate || (examDate as string) > israelDay(nowMs) || nowMs - at > TWO_YEARS_MS) {
    throw new ExamRequestError(400, 'bad_date');
  }
  if (consent !== true) throw new ExamRequestError(400, 'no_consent');
  if ((await store.addScore(playerId, examDate as string, score)) === 'exists') throw new ExamRequestError(409, 'already_reported');
}

export async function accuracy(store: ExamStore): Promise<AccuracyReport & { modelVersion: string }> {
  const [predictions, scores, model] = await Promise.all([store.predictions(), store.scores(), store.activeModel()]);
  return { ...accuracyReport(predictions, scores), modelVersion: model?.version ?? START_LINK.version };
}
