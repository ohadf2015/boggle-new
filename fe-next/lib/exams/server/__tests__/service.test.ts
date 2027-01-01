import { beforeEach, describe, expect, it } from 'vitest';
import { fakeEntries } from '@/lib/exams/__tests__/fakeBank';
import type { MemoryState } from '@/lib/education/wordMemory';
import type { PastAnswer } from '../../practice';
import {
  abandonExam, accuracy, openExamSection, overview, practiceAnswer, practiceNext, readExam, reportScore, resetBankCache, startOrResume,
  submitExamSection, type ExamView,
} from '../service';
import type { ExamStore, ReportedScore, SessionRow, StoredPrediction } from '../store';
import type { RawEntry } from '../../types';

const T0 = Date.parse('2027-01-02T09:00:00Z');

function memoryStore(entries: RawEntry[] = fakeEntries()) {
  const sessions: (SessionRow & { playerId: string; abandoned?: boolean })[] = [];
  const predictions: StoredPrediction[] = [];
  const answers: (PastAnswer & { playerId: string })[] = [];
  const memory = new Map<string, MemoryState>();
  const scores: ReportedScore[] = [];
  const store: ExamStore = {
    bankEntries: async () => entries,
    activeModel: async () => null,
    sessions: async (p) => sessions.filter((s) => s.playerId === p && !s.abandoned).map((s) => ({ ...s })).reverse(),
    createSession: async (playerId, kind, state) => {
      const row = { id: `s${sessions.length}`, playerId, kind, state, revision: 0, createdAt: new Date(T0).toISOString(), finishedAt: null };
      sessions.push(row);
      return row;
    },
    saveSession: async (_p, row, state, done) => {
      const found = sessions.find((s) => s.id === row.id)!;
      if (found.revision !== row.revision) return false;
      Object.assign(found, { state, revision: row.revision + 1, ...(done.finished ? { finishedAt: 'x' } : {}), ...(done.abandoned ? { abandoned: true } : {}) });
      return true;
    },
    savePrediction: async (playerId, sessionId, kind, p, extra) => {
      if (!predictions.some((x) => x.sessionId === sessionId)) {
        predictions.push({ playerId, sessionId, kind, modelVersion: p.modelVersion, point: p.point, low: p.low, high: p.high, theta: p.theta, thetaSd: p.thetaSd, baseline: p.baseline, createdAt: new Date(T0).toISOString(), ...extra });
      }
    },
    predictions: async (p) => predictions.filter((x) => !p || x.playerId === p),
    addAnswers: async (playerId, _s, list) => { answers.push(...list.map((a) => ({ ...a, playerId }))); },
    answers: async (p) => answers.filter((a) => a.playerId === p),
    memory: async () => new Map(memory),
    saveMemory: async (_p, key, state) => { memory.set(key, state); },
    scores: async (p) => scores.filter((s) => !p || s.playerId === p),
    addScore: async (playerId, examDate, score) => {
      if (scores.some((s) => s.playerId === playerId && s.examDate === examDate)) return 'exists';
      scores.push({ id: `o${scores.length}`, playerId, examDate, score, holdout: true });
      return 'saved';
    },
    deleteScore: async (p, id) => { scores.splice(0, scores.length, ...scores.filter((s) => s.id !== id || s.playerId !== p)); },
    tuningScores: async () => scores.filter((s) => !s.holdout),
    usage: async () => ({ exams: 0, people: 0 }),
  };
  return { store, sessions, predictions, answers, memory };
}

async function finish(store: ExamStore, started: ExamView, player = 'p1') {
  let view = started;
  let now = T0;
  while (view.section) {
    view = await openExamSection(store, player, view.id, now);
    now += 30_000;
    view = await submitExamSection(store, player, view.id, view.section!.index, Object.fromEntries(view.section!.items.map((i) => [i.id, 0])), now);
  }
  return view;
}

describe('exam service', () => {
  beforeEach(resetBankCache);

  it('hides the questions until the clock runs', async () => {
    const { store } = memoryStore();
    const view = await startOrResume(store, 'p1', 'adaptive', 's', T0);
    expect(view.section).toMatchObject({ items: [], passage: null, index: 0, total: 6 });
    expect((await openExamSection(store, 'p1', view.id, T0)).section!.items).toHaveLength(4);
  });

  it('runs an exam to the end, keeps one prediction and every answer', async () => {
    const t = memoryStore();
    const done = await finish(t.store, await startOrResume(t.store, 'p1', 'adaptive', 's', T0));
    expect(done.result!.review.flatMap((r) => r.items)).toHaveLength(23);
    expect(done.result!.review[0].items[0].explanation).toBe('הסבר קצר');
    expect(t.predictions).toHaveLength(1);
    expect(t.predictions[0]).toMatchObject({ countable: true, total: 23, point: done.result!.prediction.point });
    expect(t.answers).toHaveLength(23);
    // The same last section sent again changes nothing.
    await submitExamSection(t.store, 'p1', done.id, 5, {}, T0);
    expect(t.predictions).toHaveLength(1);
    expect(t.answers).toHaveLength(23);
  });

  it('keeps a prediction that failed to land the first time', async () => {
    const t = memoryStore();
    const done = await finish(t.store, await startOrResume(t.store, 'p1', 'adaptive', 's', T0));
    t.predictions.length = 0;
    await readExam(t.store, 'p1', done.id, T0);
    expect(t.predictions).toHaveLength(1);
  });

  it('hands back the open exam, and never another student\'s', async () => {
    const { store } = memoryStore();
    const first = await startOrResume(store, 'p1', 'adaptive', 's', T0);
    expect((await startOrResume(store, 'p1', 'fixed', 't', T0)).id).toBe(first.id);
    await expect(readExam(store, 'p2', first.id, T0)).rejects.toMatchObject({ status: 404 });
    await abandonExam(store, 'p1', first.id);
    expect((await startOrResume(store, 'p1', 'adaptive', 'u', T0)).id).not.toBe(first.id);
  });

  it('gives the fixed test once', async () => {
    const { store } = memoryStore();
    const view = await startOrResume(store, 'p1', 'fixed', 's', T0);
    await expect(abandonExam(store, 'p1', view.id)).rejects.toMatchObject({ code: 'fixed_cannot_restart' });
    const done = await finish(store, view);
    expect(done.result!.prediction.baseline).not.toBeNull();
    await expect(startOrResume(store, 'p1', 'fixed', 't', T0)).rejects.toMatchObject({ code: 'fixed_already_taken' });
  });

  it('two tabs cannot both hand in a section', async () => {
    const t = memoryStore();
    const view = await startOrResume(t.store, 'p1', 'adaptive', 's', T0);
    await openExamSection(t.store, 'p1', view.id, T0);
    const save = t.store.saveSession;
    t.store.saveSession = async (p, row, state, done) => { t.sessions[0].revision += 1; return save(p, row, state, done); };
    await expect(submitExamSection(t.store, 'p1', view.id, 0, {}, T0)).rejects.toMatchObject({ code: 'changed_elsewhere' });
  });

  it('falls back to the demo set, and a demo result is never evidence', async () => {
    const t = memoryStore([]);
    const done = await finish(t.store, await startOrResume(t.store, 'p1', 'adaptive', 's', T0));
    expect((await overview(t.store, 'p1', T0)).source).toBe('sample');
    expect(done.result!.countable).toBe(false);
  });

  it('practice: never opens exam questions, explains, and schedules a miss', async () => {
    const t = memoryStore();
    await expect(practiceAnswer(t.store, 'p1', 'sc-exam-1-vocab-0', 'sc-exam-1-vocab-0 right', T0)).rejects.toMatchObject({ status: 404 });
    const next = (await practiceNext(t.store, 'p1', { recent: [], seed: 'n' }, T0))!;
    expect(JSON.stringify(next)).not.toContain('הסבר');
    const miss = await practiceAnswer(t.store, 'p1', next.items[0].id, `${next.items[0].id} x`, T0);
    expect(miss).toMatchObject({ correct: false, answer: `${next.items[0].id} right`, explanation: 'הסבר קצר', nextReview: '2027-01-02' });
    expect(t.memory.size).toBe(1);
    expect((await overview(t.store, 'p1', T0)).practice.due).toBe(0);
    expect((await overview(t.store, 'p1', T0 + 86_400_000)).practice.due).toBe(1);
  });

  it('practice leaves the prediction alone', async () => {
    const t = memoryStore();
    for (let n = 0; n < 10; n++) {
      const next = (await practiceNext(t.store, 'p1', { recent: [], seed: `n${n}` }, T0))!;
      await practiceAnswer(t.store, 'p1', next.items[0].id, `${next.items[0].id} right`, T0);
    }
    expect(t.predictions).toEqual([]);
  });

  it('checks a reported score and takes it once per exam day', async () => {
    const { store } = memoryStore();
    const good = { examDate: '2027-01-01', score: 117, consent: true };
    await reportScore(store, 'p1', good, T0);
    await expect(reportScore(store, 'p1', good, T0)).rejects.toMatchObject({ code: 'already_reported' });
    for (const [bad, code] of [
      [{ ...good, score: 49 }, 'bad_score'], [{ ...good, score: 110.5 }, 'bad_score'], [{ ...good, score: '110' }, 'bad_score'],
      [{ ...good, examDate: '2027-02-30' }, 'bad_date'], [{ ...good, examDate: '2027-01-05' }, 'bad_date'], [{ ...good, examDate: '2020-01-05' }, 'bad_date'],
      [{ ...good, consent: false }, 'no_consent'],
    ] as const) await expect(reportScore(store, 'p1', bad, T0)).rejects.toMatchObject({ code });
  });

  it('the accuracy page is empty until scores exist', async () => {
    const { store } = memoryStore();
    expect(await accuracy(store)).toMatchObject({ reported: 0, all: null, comparison: null });
  });
});
