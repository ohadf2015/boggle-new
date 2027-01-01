/** Everything the exam trainer reads and writes. Service role only: the tables refuse every client. */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { FrozenPrediction, OfficialScore } from '../accuracy';
import type { Link } from '../predict';
import type { PastAnswer } from '../practice';
import type { ExamKind, ExamState } from '../session';
import type { Prediction, RawEntry } from '../types';
import type { MemoryState, StoredStrength } from '@/lib/education/wordMemory';

export const EXAM = 'amirnet';

export class ExamStorageError extends Error {
  /** The tables are not there yet: the migration has not been run. */
  readonly missing: boolean;
  constructor(what: string, error: { code?: string; message: string }) {
    super(`exam storage, ${what}: ${error.message}`);
    this.missing = error.code === '42P01' || error.code === 'PGRST205';
  }
}

export interface SessionRow {
  id: string;
  kind: ExamKind;
  state: ExamState;
  revision: number;
  createdAt: string;
  finishedAt: string | null;
}
export interface StoredPrediction extends FrozenPrediction {
  sessionId: string;
  modelVersion: string;
  theta: number;
  thetaSd: number;
  correct: number;
  total: number;
}
export interface ModelRow {
  version: string;
  link: Link;
  baselineLink: Link;
  difficulties: Record<string, { b: number; bSd: number }>;
}
export interface ReportedScore extends OfficialScore {
  id: string;
}

export interface ExamStore {
  bankEntries(): Promise<RawEntry[]>;
  activeModel(): Promise<ModelRow | null>;
  sessions(playerId: string): Promise<SessionRow[]>;
  createSession(playerId: string, kind: ExamKind, state: ExamState): Promise<SessionRow | 'conflict'>;
  /** False when somebody else wrote first. */
  saveSession(playerId: string, row: SessionRow, state: ExamState, done: { finished?: boolean; abandoned?: boolean }): Promise<boolean>;
  savePrediction(playerId: string, sessionId: string, kind: ExamKind, p: Prediction, extra: { correct: number; total: number; countable: boolean }): Promise<void>;
  /** All players when no id is given. */
  predictions(playerId?: string): Promise<StoredPrediction[]>;
  addAnswers(playerId: string, sessionId: string | null, answers: readonly PastAnswer[]): Promise<void>;
  answers(playerId: string): Promise<PastAnswer[]>;
  memory(playerId: string): Promise<Map<string, MemoryState>>;
  saveMemory(playerId: string, key: string, state: MemoryState): Promise<void>;
  scores(playerId?: string): Promise<ReportedScore[]>;
  /** Scores the model may learn from. The locked-away part is left out in the query itself. */
  tuningScores(): Promise<ReportedScore[]>;
  addScore(playerId: string, examDate: string, score: number): Promise<'saved' | 'exists'>;
  deleteScore(playerId: string, id: string): Promise<void>;
  /** Finished exams and the people behind them, admins and test accounts left out. */
  usage(): Promise<{ exams: number; people: number }>;
}

const PAGE = 1000;

/** PostgREST hands back at most 1000 rows a call, silently. */
async function everyRow<T>(what: string, page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw new ExamStorageError(what, error);
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
}

interface SessionDb { id: string; kind: ExamKind; state: ExamState; revision: number; created_at: string; finished_at: string | null }
const toSession = (r: SessionDb): SessionRow => ({ id: r.id, kind: r.kind, state: r.state, revision: r.revision, createdAt: r.created_at, finishedAt: r.finished_at });
const SESSION_COLUMNS = 'id, kind, state, revision, created_at, finished_at';

interface PredictionDb {
  session_id: string; player_id: string; kind: ExamKind; model_version: string; point: number; low: number; high: number; theta: number; theta_sd: number;
  baseline: number | null; countable: boolean; correct: number; total: number; created_at: string;
}
interface MemoryDb {
  memory_key: string; ease_factor: number | string; interval: number; repetitions: number; next_review_date: string; last_review_date: string;
  correct_days: number; last_correct_date: string | null; best_gap_days: number; strength: StoredStrength;
}

export function supabaseExamStore(db: SupabaseClient): ExamStore {
  const check = (what: string, error: { code?: string; message: string } | null) => {
    if (error) throw new ExamStorageError(what, error);
  };
  const scoreQuery = () => db.from('exam_official_scores').select('id, player_id, exam_date, score, holdout').eq('exam', EXAM);
  const readScores = async (narrow: (q: ReturnType<typeof scoreQuery>) => ReturnType<typeof scoreQuery>): Promise<ReportedScore[]> => {
    const rows = await everyRow<{ id: string; player_id: string; exam_date: string; score: number; holdout: boolean }>('read scores', (from, to) =>
      narrow(scoreQuery()).order('exam_date', { ascending: false }).order('id').range(from, to));
    return rows.map((r) => ({ id: r.id, playerId: r.player_id, examDate: r.exam_date, score: r.score, holdout: r.holdout }));
  };
  return {
    async bankEntries() {
      const rows = await everyRow<{ payload: RawEntry }>('read bank', (from, to) =>
        db.from('exam_items').select('payload').eq('exam', EXAM).eq('active', true).order('id').range(from, to));
      return rows.map((r) => r.payload);
    },
    async activeModel() {
      const { data, error } = await db.from('exam_models').select('version, link, baseline_link, difficulties')
        .eq('exam', EXAM).eq('active', true).order('created_at', { ascending: false }).limit(1).maybeSingle();
      check('read model', error);
      if (!data) return null;
      const row = data as { version: string; link: Link; baseline_link: Link; difficulties: ModelRow['difficulties'] };
      return { version: row.version, link: row.link, baselineLink: row.baseline_link, difficulties: row.difficulties ?? {} };
    },
    async sessions(playerId) {
      const rows = await everyRow<SessionDb>('read exams', (from, to) =>
        db.from('exam_sessions').select(SESSION_COLUMNS).eq('player_id', playerId).eq('exam', EXAM).is('abandoned_at', null)
          .order('created_at', { ascending: false }).range(from, to));
      return rows.map(toSession);
    },
    async createSession(playerId, kind, state) {
      const { data, error } = await db.from('exam_sessions').insert({ player_id: playerId, exam: EXAM, kind, state }).select(SESSION_COLUMNS).single();
      if (error?.code === '23505') return 'conflict';
      check('start exam', error);
      return toSession(data as SessionDb);
    },
    async saveSession(playerId, row, state, done) {
      const now = new Date().toISOString();
      const { data, error } = await db.from('exam_sessions')
        .update({ state, revision: row.revision + 1, ...(done.finished ? { finished_at: now } : {}), ...(done.abandoned ? { abandoned_at: now } : {}) })
        .eq('id', row.id).eq('player_id', playerId).eq('revision', row.revision).select('id');
      check('save exam', error);
      return (data ?? []).length === 1;
    },
    async savePrediction(playerId, sessionId, kind, p, extra) {
      const { error } = await db.from('exam_predictions').insert({
        session_id: sessionId, player_id: playerId, exam: EXAM, kind, model_version: p.modelVersion, point: p.point, low: p.low, high: p.high,
        theta: p.theta, theta_sd: p.thetaSd, baseline: p.baseline, correct: extra.correct, total: extra.total, countable: extra.countable,
      });
      // A repeat of the last request finds the row already there: the first one stands.
      if (error && error.code !== '23505') throw new ExamStorageError('save prediction', error);
    },
    async predictions(playerId) {
      const rows = await everyRow<PredictionDb>('read predictions', (from, to) => {
        const q = db.from('exam_predictions')
          .select('session_id, player_id, kind, model_version, point, low, high, theta, theta_sd, baseline, countable, correct, total, created_at').eq('exam', EXAM);
        return (playerId ? q.eq('player_id', playerId) : q).order('created_at', { ascending: false }).order('session_id').range(from, to);
      });
      return rows.map((r) => ({
        sessionId: r.session_id, playerId: r.player_id, kind: r.kind, modelVersion: r.model_version, point: r.point, low: r.low, high: r.high, theta: r.theta, thetaSd: r.theta_sd,
        baseline: r.baseline, countable: r.countable, correct: r.correct, total: r.total, createdAt: r.created_at,
      }));
    },
    async addAnswers(playerId, sessionId, answers) {
      const { error } = await db.from('exam_answers').insert(
        answers.map((a) => ({ player_id: playerId, exam: EXAM, session_id: sessionId, item_id: a.itemId, correct: a.correct })));
      check('save answers', error);
    },
    async answers(playerId) {
      const rows = await everyRow<{ item_id: string; correct: boolean }>('read answers', (from, to) =>
        db.from('exam_answers').select('item_id, correct').eq('player_id', playerId).eq('exam', EXAM).order('id').range(from, to));
      return rows.map((r) => ({ itemId: r.item_id, correct: r.correct }));
    },
    async memory(playerId) {
      const rows = await everyRow<MemoryDb>('read reviews', (from, to) =>
        db.from('exam_review_state')
          .select('memory_key, ease_factor, interval, repetitions, next_review_date, last_review_date, correct_days, last_correct_date, best_gap_days, strength')
          .eq('player_id', playerId).eq('exam', EXAM).order('memory_key').range(from, to));
      return new Map(rows.map((r) => [r.memory_key, {
        easeFactor: Number(r.ease_factor), interval: r.interval, repetitions: r.repetitions, nextReviewDate: r.next_review_date, lastReviewDate: r.last_review_date,
        correctDays: r.correct_days, lastCorrectDate: r.last_correct_date, bestGapDays: r.best_gap_days, strength: r.strength,
      }]));
    },
    async saveMemory(playerId, key, s) {
      const { error } = await db.from('exam_review_state').upsert({
        player_id: playerId, exam: EXAM, memory_key: key, ease_factor: s.easeFactor, interval: s.interval, repetitions: s.repetitions,
        next_review_date: s.nextReviewDate, last_review_date: s.lastReviewDate, correct_days: s.correctDays, last_correct_date: s.lastCorrectDate,
        best_gap_days: s.bestGapDays, strength: s.strength,
      }, { onConflict: 'player_id,exam,memory_key' });
      check('save review', error);
    },
    scores: (playerId) => readScores((q) => (playerId ? q.eq('player_id', playerId) : q)),
    tuningScores: () => readScores((q) => q.eq('holdout', false)),
    async addScore(playerId, examDate, score) {
      const { error } = await db.from('exam_official_scores').insert({ player_id: playerId, exam: EXAM, exam_date: examDate, score, consent: true });
      if (error?.code === '23505') return 'exists';
      check('save score', error);
      return 'saved';
    },
    async deleteScore(playerId, id) {
      const { error } = await db.from('exam_official_scores').delete().eq('id', id).eq('player_id', playerId);
      check('delete score', error);
    },
    async usage() {
      const rows = await everyRow<{ player_id: string }>('count exams', (from, to) =>
        db.from('exam_predictions').select('player_id, profiles!inner(is_admin, is_test_account)').eq('exam', EXAM)
          .not('profiles.is_admin', 'is', true).not('profiles.is_test_account', 'is', true).order('session_id').range(from, to));
      return { exams: rows.length, people: new Set(rows.map((r) => r.player_id)).size };
    },
  };
}
