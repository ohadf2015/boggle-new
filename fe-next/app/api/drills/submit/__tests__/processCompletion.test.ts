// @ts-nocheck
import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@/lib/posthog', () => ({
  getPostHogServer: vi.fn().mockReturnValue({ capture: vi.fn() }),
}));

vi.mock('@/utils/sentry', () => ({
  captureApiError: vi.fn(),
}));

// processCompletion fires-and-forgets the daily-quest evaluator; mock it so the
// dynamic import can't resolve after the test environment is torn down.
vi.mock('@/backend/modules/dailyMissionsManager', () => ({
  completeDailyQuestsForResult: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/shared/dailyQuestPool', () => ({ emptyQuestResult: vi.fn((r) => r) }));

import { processBrainDrillCompletion } from '../processCompletion';
import { completeDailyQuestsForResult } from '@/backend/modules/dailyMissionsManager';

const validBody = {
  drillType: 'lightning-round',
  level: 2,
  score: 600,
  durationSeconds: 30,
  wordsFound: 15,
};

function makeMockSupabase(opts: {
  existingIdempotent?: Record<string, unknown> | null;
  existingProgress?: Record<string, unknown> | null;
  existingBrainScore?: Record<string, unknown> | null;
  lastSessionScore?: number | null;
  recentRows?: Record<string, unknown>[];
  /** A benchmark row inside the cooldown window (dedicated lookup). */
  recentCheck?: Record<string, unknown> | null;
} = {}) {
  const existingIdempotent = opts.existingIdempotent ?? null;
  const existingProgress = opts.existingProgress ?? null;
  const existingBrainScore = opts.existingBrainScore ?? null;
  const lastSessionScore = opts.lastSessionScore ?? null;
  const recentRows = opts.recentRows
    ?? (lastSessionScore != null
      ? [{ score: lastSessionScore, level: 2, created_at: '2026-09-24T00:00:00Z', extra_data: null }]
      : []);
  const spies = {
    sessionInsert: vi.fn(),
    progressInsert: vi.fn().mockResolvedValue({ error: null }),
    progressUpdate: vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) }),
    historyUpsert: vi.fn().mockResolvedValue({ error: null }),
  };

  return {
    spies,
    rpc: vi.fn().mockResolvedValue({ data: [{ xp_granted: 30 }], error: null }),
    from: vi.fn().mockImplementation((table: string) => {
      if (table === 'drill_sessions') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                gte: vi.fn().mockReturnValue({
                  filter: vi.fn().mockImplementation((col: string) => {
                    const data = col === 'extra_data->>benchmark' ? (opts.recentCheck ?? null) : existingIdempotent;
                    const maybeSingle = vi.fn().mockResolvedValue({ data, error: null });
                    return { maybeSingle, limit: vi.fn().mockReturnValue({ maybeSingle }) };
                  }),
                }),
                order: vi.fn().mockReturnValue({
                  limit: vi.fn().mockResolvedValue({ data: recentRows, error: null }),
                }),
              }),
            }),
          }),
          insert: spies.sessionInsert.mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { id: 'sess-1', score: validBody.score, level: validBody.level },
                error: null,
              }),
            }),
          }),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        };
      }
      if (table === 'drill_progress') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: existingProgress,
                  error: existingProgress ? null : { code: 'PGRST116' },
                }),
              }),
            }),
          }),
          insert: spies.progressInsert,
          update: spies.progressUpdate,
        };
      }
      if (table === 'brain_scores') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: existingBrainScore, error: null }),
            }),
          }),
          insert: vi.fn().mockResolvedValue({ error: null }),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        };
      }
      if (table === 'brain_score_history') {
        const row = { data: null, error: null };
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                eq: vi.fn().mockReturnValue({
                  single: vi.fn().mockResolvedValue(row),
                  maybeSingle: vi.fn().mockResolvedValue(row),
                }),
              }),
            }),
          }),
          insert: vi.fn().mockResolvedValue({ error: null }),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
          upsert: spies.historyUpsert,
        };
      }
      return {};
    }),
  };
}

describe('processBrainDrillCompletion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects missing required fields with 400', async () => {
    const supabase = makeMockSupabase();
    const result = await processBrainDrillCompletion(
      { drillType: 'lightning-round', level: 1 } as unknown,
      'user-1',
      '',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
    }
  });

  it('returns idempotent=true when submissionId matches a recent session', async () => {
    const supabase = makeMockSupabase({
      existingIdempotent: { id: 'sess-prior', score: 400, level: 1 },
    });
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-uuid-1',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body.idempotent).toBe(true);
      expect(result.body.xpAwarded).toBe(0);
    }
    expect(supabase.rpc).not.toHaveBeenCalledWith('increment_player_xp', expect.anything());
  });

  it('answers like a repeat and pays nothing when the same game was saved a moment ago', async () => {
    const supabase = makeMockSupabase();
    supabase.spies.sessionInsert.mockReturnValueOnce({
      select: () => ({ single: async () => ({ data: null, error: { code: '23505', message: 'duplicate key' } }) }),
    });
    const result = await processBrainDrillCompletion(validBody, 'user-1', 'sub-uuid-1',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' });
    expect(result).toMatchObject({ ok: true, body: { idempotent: true, xpAwarded: 0 } });
    expect(supabase.rpc).not.toHaveBeenCalled();
    expect(supabase.spies.progressInsert).not.toHaveBeenCalled();
  });

  it.each([
    ['the request id when the game has none', undefined, 'sub-uuid-1'],
    ["the game's own id", { submissionId: 'game-1' }, 'game-1'],
  ])('saves the game under %s', async (_name, extraData, expected) => {
    const supabase = makeMockSupabase();
    await processBrainDrillCompletion({ ...validBody, extraData }, 'user-1', 'sub-uuid-1',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' });
    expect(supabase.spies.sessionInsert.mock.calls[0][0].extra_data.submissionId).toBe(expected);
  });

  it('upserts daily history with integer scores instead of insert', async () => {
    const supabase = makeMockSupabase();
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-history',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' },
    );
    expect(result.ok).toBe(true);
    expect(supabase.spies.historyUpsert).toHaveBeenCalledTimes(1);
    const [row, opts] = supabase.spies.historyUpsert.mock.calls[0];
    expect(opts).toEqual({ onConflict: 'user_id,period_type,period_start' });
    expect(Number.isInteger(row.overall_score)).toBe(true);
    expect(Number.isInteger(row.processing_speed)).toBe(true);
    expect(row.drills_completed).toBe(1);
    expect(row.games_played).toBe(0);
  });

  it('happy path returns success with brainScore + xpAwarded', async () => {
    const supabase = makeMockSupabase();
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-uuid-2',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body.success).toBe(true);
      expect(result.body.brainScore).toBeDefined();
      expect(result.body.brainScore.targetDomain).toBeDefined();
      expect(typeof result.body.xpAwarded).toBe('number');
    }
  });

  it('given the drill XP crosses a player level, when completed, then levelUp carries old and new player level', async () => {
    const supabase = makeMockSupabase();
    supabase.rpc.mockResolvedValue({ data: [{ xp_granted: 30, new_total_xp: 280, new_level: 2 }], error: null });
    const result = await processBrainDrillCompletion(validBody, 'user-1', 'sub-lvl', { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' });
    expect(result.ok && result.body.levelUp).toEqual({ oldLevel: 1, newLevel: 2 });
    expect(result.ok && result.body.xpAwarded).toBe(30);
  });

  it('grants XP with the service client, never with the player session', async () => {
    const session = makeMockSupabase();
    const admin = { rpc: vi.fn().mockResolvedValue({ data: [{ xp_granted: 48, new_total_xp: 90, new_level: 1 }], error: null }) };
    const result = await processBrainDrillCompletion(validBody, 'user-1', 'sub-svc', { supabase: session, admin, source: 'live' });
    expect(session.rpc).not.toHaveBeenCalled();
    expect(admin.rpc).toHaveBeenCalledWith('increment_player_xp', { p_player_id: 'user-1', p_xp_amount: 48 });
    expect(result.ok && result.body.xpAwarded).toBe(48);
  });

  it('still saves the drill, with no XP, when the service client is missing', async () => {
    const session = makeMockSupabase();
    const result = await processBrainDrillCompletion(validBody, 'user-1', 'sub-none', { supabase: session, admin: null, source: 'live' });
    expect(session.spies.sessionInsert).toHaveBeenCalled();
    expect(result.ok && result.body.xpAwarded).toBe(0);
  });

  it('given the daily-quest XP crosses a level, when completed, then levelUp spans drill and quest XP', async () => {
    const supabase = makeMockSupabase();
    supabase.rpc.mockResolvedValue({ data: [{ xp_granted: 30, new_total_xp: 280, new_level: 2 }], error: null });
    completeDailyQuestsForResult.mockResolvedValueOnce({ xpEarned: 100, levelUp: { oldLevel: 2, newLevel: 3 } });
    const result = await processBrainDrillCompletion(validBody, 'user-1', 'sub-quest', { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' });
    expect(result.ok && result.body.levelUp).toEqual({ oldLevel: 1, newLevel: 3 });
  });

  it('given a replayed submission, then the daily quests are not credited again', async () => {
    const supabase = makeMockSupabase({ existingIdempotent: { id: 'sess-prior', score: 400, level: 1 } });
    await processBrainDrillCompletion(validBody, 'user-1', 'sub-replay', { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' });
    expect(completeDailyQuestsForResult).not.toHaveBeenCalled();
  });

  it('given drill XP that stays inside the player level, when completed, then levelUp is null', async () => {
    const supabase = makeMockSupabase();
    supabase.rpc.mockResolvedValue({ data: [{ xp_granted: 30, new_total_xp: 100, new_level: 1 }], error: null });
    const result = await processBrainDrillCompletion(validBody, 'user-1', 'sub-nolvl', { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'live' });
    expect(result.ok && result.body.levelUp).toBeNull();
  });

  it('returns improvement signals; first ever play is not a personal best', async () => {
    const supabase = makeMockSupabase();
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-uuid-3',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body.improvement).toBeDefined();
      expect(result.body.improvement.isPersonalBest).toBe(false);
      expect(result.body.improvement.totalPlays).toBe(0);
      expect(result.body.improvement.currentScore).toBe(validBody.score);
    }
  });

  it('flags a personal best when the run beats the prior high score', async () => {
    const supabase = makeMockSupabase({
      existingProgress: { id: 'prog-1', level: 2, high_score: 400, total_plays: 3, total_score: 900, avg_score: 300 },
    });
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-uuid-4',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body.improvement.isPersonalBest).toBe(true);
      expect(result.body.improvement.previousBest).toBe(400);
      expect(result.body.improvement.averageScore).toBe(300);
    }
  });

  it('flags improvedVsLast via the drill_sessions recent-sessions query (.order.limit)', async () => {
    const supabase = makeMockSupabase({
      existingProgress: { id: 'prog-1', level: 2, high_score: 900, total_plays: 4, total_score: 2000, avg_score: 500 },
      lastSessionScore: 500,
    });
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-uuid-5',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body.improvement.improvedVsLast).toBe(true);
      expect(result.body.improvement.isPersonalBest).toBe(false);
    }
  });

  it('does not flag improvedVsLast when the previous session scored higher', async () => {
    const supabase = makeMockSupabase({
      existingProgress: { id: 'prog-1', level: 2, high_score: 900, total_plays: 4, total_score: 2000, avg_score: 500 },
      lastSessionScore: 650,
    });
    const result = await processBrainDrillCompletion(
      validBody,
      'user-1',
      'sub-uuid-6',
      { supabase: supabase as unknown as never, admin: supabase as unknown as never, source: 'offline-sync' },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body.improvement.improvedVsLast).toBe(false);
    }
  });

  describe('Brain Check (fixed-protocol benchmark)', () => {
    const checkBody = { drillType: 'lightning-round', level: 1, score: 120, durationSeconds: 60, wordsFound: 9, extraData: { benchmark: true } };
    const run = (supabase, body = checkBody) =>
      processBrainDrillCompletion(body, 'user-1', 'sub-check', { supabase, source: 'live' });

    it('records an on-protocol check and leaves training progress untouched', async () => {
      const supabase = makeMockSupabase({
        existingProgress: { id: 'prog-1', level: 1, high_score: 40, total_plays: 3, total_score: 90, avg_score: 30 },
      });
      const result = await run(supabase);
      expect(result.ok && result.body.brainCheck).toBe('recorded');
      expect(result.ok && result.body.levelPromoted).toBe(false);
      expect(supabase.spies.sessionInsert.mock.calls[0][0].extra_data.benchmark).toBe(true);
      expect(supabase.spies.progressUpdate).not.toHaveBeenCalled();
      expect(supabase.spies.progressInsert).not.toHaveBeenCalled();
    });

    it('stores a check inside the cooldown as a rejected run, never a measurement', async () => {
      const supabase = makeMockSupabase({
        recentCheck: { created_at: new Date(Date.now() - 3600_000).toISOString() },
      });
      const result = await run(supabase);
      expect(result.ok && result.body.brainCheck).toBe('rejected');
      const stored = supabase.spies.sessionInsert.mock.calls[0][0].extra_data;
      expect(stored.benchmark).toBe(false);
      expect(stored.benchmarkRejected).toBe(true);
      expect(supabase.spies.progressUpdate).not.toHaveBeenCalled();
    });

    it('still rejects when 20+ training runs pushed the last check out of the recent feed', async () => {
      const training = Array.from({ length: 20 }, (_, i) => ({ score: 50, level: 1, created_at: new Date(Date.now() - i * 60_000).toISOString(), extra_data: null }));
      const supabase = makeMockSupabase({
        recentRows: training,
        recentCheck: { created_at: new Date(Date.now() - 2 * 3600_000).toISOString() },
      });
      const result = await run(supabase);
      expect(result.ok && result.body.brainCheck).toBe('rejected');
    });

    it('rejects a check played off-protocol (wrong level)', async () => {
      const supabase = makeMockSupabase();
      const result = await run(supabase, { ...checkBody, level: 4 });
      expect(result.ok && result.body.brainCheck).toBe('rejected');
    });
  });

  it('adaptive staircase: second struggling run at the same level demotes', async () => {
    const supabase = makeMockSupabase({
      existingProgress: { id: 'prog-1', level: 3, high_score: 300, total_plays: 8, total_score: 1200, avg_score: 150 },
      recentRows: [{ score: 30, level: 3, created_at: '2026-09-24T00:00:00Z', extra_data: null }],
    });
    const result = await processBrainDrillCompletion(
      { ...validBody, level: 3, score: 20 },
      'user-1',
      'sub-stair',
      { supabase, source: 'live' },
    );
    expect(result.ok && result.body.newLevel).toBe(2);
  });
  describe('drill_progress.avg_score is a generated column', () => {
    it('first play inserts progress without writing avg_score', async () => {
      const supabase = makeMockSupabase();
      await processBrainDrillCompletion(validBody, 'user-1', 'sub-gen-1', { supabase, source: 'live' });
      expect(supabase.spies.progressInsert).toHaveBeenCalledTimes(1);
      expect(supabase.spies.progressInsert.mock.calls[0][0]).not.toHaveProperty('avg_score');
    });

    it('repeat play updates progress without writing avg_score', async () => {
      const supabase = makeMockSupabase({
        existingProgress: { id: 'prog-1', level: 2, high_score: 400, total_plays: 3, total_score: 900, avg_score: 300 },
      });
      await processBrainDrillCompletion(validBody, 'user-1', 'sub-gen-2', { supabase, source: 'live' });
      expect(supabase.spies.progressUpdate).toHaveBeenCalledTimes(1);
      expect(supabase.spies.progressUpdate.mock.calls[0][0]).not.toHaveProperty('avg_score');
    });
  });
});
