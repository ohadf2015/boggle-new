import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createMemoryDb } from './memoryDb';

const db = createMemoryDb();
const session = { userId: 'u1' };
const brain = vi.fn();
const blast = vi.fn();
const connections = vi.fn();

vi.mock('@/lib/admin/server', () => ({ getSupabaseAdmin: () => db.client }));
vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: session.userId } } }) } }),
}));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }), rateLimitResponse: vi.fn() }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => null }));
vi.mock('@/lib/wordValidation/serverDicts', () => ({ validateWordOnServer: async () => true }));
vi.mock('@/app/api/drills/submit/processCompletion', () => ({ processBrainDrillCompletion: (...a: unknown[]) => brain(...a) }));
vi.mock('@/app/api/blast/result/processCompletion', () => ({ processBlastCompletion: (...a: unknown[]) => blast(...a) }));
vi.mock('@/app/api/connections/daily/score/processCompletion', () => ({ processConnectionsCompletion: (...a: unknown[]) => connections(...a) }));
vi.mock('@/lib/connections/dailyScore', () => ({ validateDailySubmission: (value: unknown) => ({ ok: true, value }) }));
vi.mock('@/lib/connections/daily', () => ({ maxDailyScore: () => 10000 }));

interface Result { id: string; accepted: boolean; reason?: string; awardError?: string; awards?: Record<string, unknown> | null }
type Game = { id: string; mode: string; payload: Record<string, unknown>; clientCompletedAt: number };

const drill = (): Game => ({
  id: crypto.randomUUID(), mode: 'brain', clientCompletedAt: Date.now(),
  payload: { score: 800, drillType: 'lightning-round', level: 2, durationSeconds: 30, wordsFound: 15, extraData: { submissionId: crypto.randomUUID() } },
});
const blastGame = (score = 500): Game => ({
  id: crypto.randomUUID(), mode: 'blast', clientCompletedAt: Date.now(),
  payload: {
    score, tilesCleared: 20, totalTiles: 25, clearPercentage: 80, wordsFound: ['hello', 'world'], bestWord: 'hello',
    maxCombo: 3, stars: 2, difficulty: 'medium', language: 'en',
  },
});
const daily = (): Game => ({
  id: crypto.randomUUID(), mode: 'connections', clientCompletedAt: Date.now(),
  payload: { score: 500, puzzleDate: new Date().toISOString().slice(0, 10), language: 'en' },
});

/** A fresh copy of the route has an empty in-process cache, as after a restart. */
async function server() {
  vi.resetModules();
  const { POST } = await import('../route');
  return async (...games: unknown[]): Promise<Result[]> => {
    const res = await POST(new NextRequest('http://localhost/api/scores/sync', { method: 'POST', body: JSON.stringify({ submissions: games }) }));
    return (await res.json()).results;
  };
}

const claims = () => db.rows('offline_award_log');
const saveDrill = (body: Game['payload'], userId: string) => db.rows('drill_sessions').push({ id: crypto.randomUUID(), user_id: userId, extra_data: body.extraData });
const saveBlast = (d: Record<string, unknown>, userId: string) => db.rows('blast_results').push({
  id: crypto.randomUUID(), user_id: userId, score: d.score, tiles_cleared: d.tilesCleared, words_found: (d.wordsFound as string[]).length,
  best_word: d.bestWord, max_combo: d.maxCombo, difficulty: d.difficulty, language: d.language, created_at: new Date().toISOString(),
});

describe('POST /api/scores/sync pays each game once', () => {
  beforeEach(() => {
    db.reset();
    session.userId = 'u1';
    vi.clearAllMocks();
    brain.mockImplementation(async (body, userId) => { saveDrill(body, userId); return { ok: true, body: { xpAwarded: 30 } }; });
    blast.mockImplementation(async (data, userId) => { saveBlast(data, userId); return { ok: true, body: { xpAwarded: 40 } }; });
    connections.mockImplementation(async () => ({ ok: true, body: { action: 'insert', streak: 1 } }));
  });

  it.each([['brain', drill, brain], ['blast', blastGame, blast], ['connections', daily, connections]] as const)(
    '%s: five requests at once, then again after a restart', async (_mode, make, handler) => {
      const game = make();
      const send = await server();
      const first = (await Promise.all(Array.from({ length: 5 }, () => send(game)))).flat();
      expect(first.some((r) => r.accepted && r.awards)).toBe(true);
      expect(first.filter((r) => !r.accepted).every((r) => r.awardError === 'award_in_progress')).toBe(true);

      const [again] = await (await server())(game);
      expect(again.accepted).toBe(true);
      expect(again.awards).toEqual(claims()[0].awards);
      expect(handler).toHaveBeenCalledTimes(1);
    });

  it('keeps players with the same id apart, in the log and in the process', async () => {
    const game = drill();
    const send = await server();
    brain.mockImplementationOnce(async () => ({ ok: true, body: { xpAwarded: 77 } }));
    await send(game);
    session.userId = 'u2';
    const [other] = await send(game);
    expect(other).toMatchObject({ accepted: true, awards: { xpAwarded: 30 } });
    expect(claims().map((r) => r.user_id)).toEqual(['u1', 'u2']);
  });

  it('treats one id in capitals and small letters as one game', async () => {
    const game = drill();
    const send = await server();
    await send(game);
    await send({ ...game, id: game.id.toUpperCase() });
    expect(brain).toHaveBeenCalledTimes(1);
  });

  it('gives the claim back when nothing was saved, and the next try pays', async () => {
    const game = drill();
    const send = await server();
    brain.mockResolvedValueOnce({ ok: false, status: 500, error: 'down' });
    expect((await send(game))[0].accepted).toBe(false);
    expect(claims()).toHaveLength(0);
    expect((await send(game))[0]).toMatchObject({ accepted: true, awards: { xpAwarded: 30 } });
  });

  it.each([['brain', drill, brain, saveDrill], ['blast', blastGame, blast, saveBlast]] as const)(
    '%s: keeps the claim when the handler fails after saving the game', async (_mode, make, handler, save) => {
      const game = make();
      const send = await server();
      handler.mockImplementationOnce(async (data, userId) => { save(data, userId); throw new Error('connection reset'); });
      expect((await send(game))[0].accepted).toBe(true);
      await (await server())(game);
      expect(handler).toHaveBeenCalledTimes(1);
      expect(claims()[0].awards).toEqual({ incomplete: true });
    });

  it('a claim whose request died waits, then pays only if the game was never saved', async () => {
    const [unsaved, saved] = [drill(), drill()];
    const send = await server();
    await send(unsaved, saved);
    db.rows('drill_sessions').splice(0, 1);
    claims().forEach((r) => { r.awards = null; });
    brain.mockClear();

    const fresh = await server();
    expect((await fresh(unsaved, saved)).map((r) => r.accepted)).toEqual([false, false]);
    expect(brain).not.toHaveBeenCalled();

    claims().forEach((r) => { r.awarded_at = new Date(Date.now() - 11 * 60 * 1000).toISOString(); });
    const both = (await Promise.all([fresh(unsaved, saved), fresh(unsaved, saved)])).flat();
    expect(both.some((r) => r.accepted)).toBe(true);
    expect(brain).toHaveBeenCalledTimes(1);
    expect(claims().map((r) => (r.awards as { xpAwarded: number }).xpAwarded)).toEqual([30, 0]);
  });

  it('pays nothing while the log cannot be written', async () => {
    const game = drill();
    const send = await server();
    db.fail('offline_award_log', 'insert');
    expect((await send(game))[0].accepted).toBe(false);
    expect(brain).not.toHaveBeenCalled();
    db.recover();
    expect((await send(game))[0].accepted).toBe(true);
  });

  it('a paid game is accepted even if its awards cannot be stored', async () => {
    const game = drill();
    db.fail('offline_award_log', 'update');
    expect((await (await server())(game))[0]).toMatchObject({ accepted: true, awards: { xpAwarded: 30 } });
  });

  it('pays nothing for waiting games that an earlier version already saved', async () => {
    const games = [drill(), blastGame()];
    saveDrill(games[0].payload, 'u1');
    saveBlast(games[1].payload, 'u1');
    const results = await (await server())(...games);
    expect(results.every((r) => r.accepted && r.awards?.xpAwarded === 0)).toBe(true);
    expect(brain).not.toHaveBeenCalled();
    expect(blast).not.toHaveBeenCalled();
  });

  it('takes a hundred games at once: a bad or expired one does not hold back the rest', async () => {
    const good = Array.from({ length: 98 }, (_, i) => blastGame(100 + i));
    const noScore = { ...daily(), mode: 'daily-wordhunt', payload: { language: 'en' } };
    const old = { ...daily(), mode: 'wotd', payload: { score: 5, language: 'en', puzzleDate: '2026-05-20' } };
    const results = await (await server())(noScore, old, ...good);
    expect(results.slice(0, 2).map((r) => r.reason)).toEqual(['invalid_payload', 'puzzle_expired']);
    expect(results.slice(2).every((r) => r.accepted)).toBe(true);
    expect(blast).toHaveBeenCalledTimes(98);
  });
});
