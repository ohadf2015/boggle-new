import { describe, it, expect, vi, beforeEach } from 'vitest';

// NOTE: test lives in __tests__/ — mock paths are relative to THIS file ('../x'),
// matching how quickPlaySubmit.ts ('./x') resolves. Known repo gotcha.
vi.mock('../quickPlayRound', () => ({
  buildQuickRound: vi.fn().mockResolvedValue({
    mode: 'classic', seed: 's', durationSec: 60, grid: [['a']], words: ['cat'], perfectScore: 1000,
  }),
}));
vi.mock('../../services/economy/awardCoins', () => ({
  awardCoinsServer: vi.fn().mockResolvedValue({ success: true, newBalance: 500 }),
}));
vi.mock('../ghostRivalManager', () => ({
  updateRivalScore: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('../supabase/words', () => ({
  savePlayerWord: vi.fn().mockResolvedValue({ data: null, error: null, isNewWord: true }),
}));

const claims = vi.hoisted(() => ({ kept: new Map<string, string>(), up: false }));
vi.mock('@/backend/redis/connection', () => ({
  getSharedRedisClient: () => (claims.up ? {
    set: async (key: string) => (claims.kept.has(key) ? null : (claims.kept.set(key, '1'), 'OK')),
    del: async (key: string) => (claims.kept.delete(key) ? 1 : 0),
    get: async () => null,
    incrby: async (_key: string, by: number) => by,
    expire: async () => 1,
  } : null),
}));

import { processQuickSubmit as submitRound, quickPlayCoinsFor } from '../quickPlaySubmit';

const processQuickSubmit = (db: never, input: Parameters<typeof submitRound>[1]) => submitRound(db, input, db);
import logger from '../../utils/logger';
import { savePlayerWord } from '../supabase/words';
import { awardCoinsServer } from '../../services/economy/awardCoins';

function makeDb(rowId = 'row-1', counts: Array<{ count: number | null; error: { message: string } | null }> = []) {
  const historyRows = [{ score_pct: 40 }, { score_pct: 50 }];
  const chain: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const m of ['select', 'eq', 'gt', 'order', 'update', 'is']) {
    chain[m] = vi.fn(() => chain);
  }
  chain.then = vi.fn((ok: (v: unknown) => unknown) => ok(counts.shift() ?? { count: 0, error: null }));
  chain.insert = vi.fn(() => ({
    select: () => ({ single: () => Promise.resolve({ data: { id: rowId }, error: null }) }),
  }));
  chain.limit = vi.fn().mockResolvedValue({ data: historyRows, error: null });
  chain.single = vi.fn().mockResolvedValue({ data: { sum: 468 }, error: null });
  chain.range = vi.fn().mockResolvedValue({ data: [{ score_pct: 400 }, { score_pct: 68 }], count: 2, error: null });
  chain.maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
  const rpc = vi.fn((name: string) => {
    if (name === 'quick_play_percentile_today') return Promise.resolve({ data: 73, error: null });
    return Promise.resolve({ data: null, error: null });
  });
  return { db: { rpc, from: vi.fn(() => chain) } as never, rpc, chain };
}

const baseInput = {
  userId: 'u1', mode: 'classic' as const, language: 'en', seed: 's',
  score: 680, wordsFound: 9, durationMs: 60000,
};

beforeEach(() => {
  vi.clearAllMocks();
  claims.kept.clear();
  claims.up = false;
});

describe('processQuickSubmit', () => {
  it('rejects score above recomputed perfect', async () => {
    const { db } = makeDb();
    await expect(processQuickSubmit(db, { ...baseInput, score: 5000 }))
      .rejects.toThrow(/score/i);
  });

  it('blast tolerates cascade overshoot up to 3x, caps pct at 100', async () => {
    const { db } = makeDb();
    const out = await processQuickSubmit(db, { ...baseInput, mode: 'blast', score: 1400 });
    expect(out.scorePct).toBe(100);
    await expect(processQuickSubmit(db, { ...baseInput, mode: 'blast', score: 3001 }))
      .rejects.toThrow(/score/i);
  });

  it('computes scorePct and returns percentile + history', async () => {
    const { db } = makeDb();
    const out = await processQuickSubmit(db, baseInput);
    expect(out.scorePct).toBe(68);
    expect(out.percentileToday).toBe(73);
    expect(out.history).toEqual([40, 50]);
  });

  it('awards coins once, scaled by scorePct, capped at 200', async () => {
    const { db } = makeDb();
    const out = await processQuickSubmit(db, { ...baseInput, score: 1000 });
    expect(out.coins).toBe(quickPlayCoinsFor(100));
    expect(out.coins).toBeLessThanOrEqual(200);
    expect(vi.mocked(awardCoinsServer)).toHaveBeenCalledTimes(1);
  });

  it('a plain round reports no luck and pays the base coins', async () => {
    const { db } = makeDb('row-1');
    const out = await processQuickSubmit(db, { ...baseInput, score: 750 });
    expect(out.luck).toBeNull();
    expect(out.coins).toBe(quickPlayCoinsFor(75));
  });

  it('a lucky round pays double in the same single award', async () => {
    const { db } = makeDb('row-34');
    const out = await processQuickSubmit(db, { ...baseInput, score: 750 });
    const base = quickPlayCoinsFor(75);
    expect(out.luck).toEqual({ tier: 'lucky', multiplier: 2, bonusCoins: base });
    expect(out.coins).toBe(base * 2);
    expect(vi.mocked(awardCoinsServer)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(awardCoinsServer).mock.calls[0][1]).toBe(base * 2);
  });

  it('a round that scored nothing never rolls, even on a lucky result row', async () => {
    const { db } = makeDb('row-34');
    const out = await processQuickSubmit(db, { ...baseInput, score: 0 });
    expect(out.luck).toBeNull();
    expect(out.coins).toBe(quickPlayCoinsFor(0));
  });

  it('a jackpot round pays triple', async () => {
    const { db } = makeDb('row-0');
    const out = await processQuickSubmit(db, { ...baseInput, score: 750 });
    expect(out.luck?.tier).toBe('jackpot');
    expect(out.coins).toBe(quickPlayCoinsFor(75) * 3);
  });

  it('the seed a client sends cannot pick the roll', async () => {
    const { db } = makeDb('row-1');
    const out = await processQuickSubmit(db, { ...baseInput, seed: 's6', score: 750 });
    expect(out.luck).toBeNull();
  });

  it('grants XP via increment_player_xp RPC', async () => {
    const { db, rpc } = makeDb();
    await processQuickSubmit(db, baseInput);
    expect(rpc).toHaveBeenCalledWith('increment_player_xp',
      expect.objectContaining({ p_player_id: 'u1', p_xp_amount: expect.any(Number) }));
  });

  it('grants XP with the service client, never with the player session', async () => {
    const session = makeDb();
    const service = makeDb();
    await submitRound(session.db, baseInput, service.db);
    expect(session.rpc).not.toHaveBeenCalledWith('increment_player_xp', expect.anything());
    expect(service.rpc).toHaveBeenCalledWith('increment_player_xp', expect.objectContaining({ p_player_id: 'u1' }));
  });

  it('reports the XP the RPC granted after caps, and the new total', async () => {
    const { db, rpc } = makeDb();
    rpc.mockImplementation((name: string) => {
      if (name === 'quick_play_percentile_today') return Promise.resolve({ data: 73, error: null });
      if (name === 'increment_player_xp') return Promise.resolve({ data: [{ new_total_xp: 1234, new_level: 6, xp_granted: 17 }], error: null });
      return Promise.resolve({ data: null, error: null });
    });
    const out = await processQuickSubmit(db, baseInput);
    expect(out.xp).toBe(17);
    expect(out.newTotalXp).toBe(1234);
  });

  it('reports no XP when the grant failed', async () => {
    const { db, rpc } = makeDb();
    rpc.mockImplementation((name: string) => {
      if (name === 'quick_play_percentile_today') return Promise.resolve({ data: 73, error: null });
      if (name === 'increment_player_xp') return Promise.resolve({ data: null, error: { message: 'down' } });
      return Promise.resolve({ data: null, error: null });
    });
    const out = await processQuickSubmit(db, baseInput);
    expect(out.xp).toBe(0);
    expect(out.newTotalXp).toBeNull();
  });

  it('returns cumulative rank points (all-time sum of score_pct)', async () => {
    const { db } = makeDb();
    const out = await processQuickSubmit(db, baseInput);
    expect(out.totalPoints).toBe(468);
  });

  it('challenge acceptance updates the challenge row', async () => {
    const { db, chain } = makeDb();
    await processQuickSubmit(db, { ...baseInput, challengeId: 'ch1' });
    expect(chain.update).toHaveBeenCalledWith(
      expect.objectContaining({ accepted_by: 'u1', accepted_score: 680 }));
  });

  it('saves words to player collection (best-effort)', async () => {
    const { db } = makeDb();
    const words = [
      { word: 'apple', score: 10 },
      { word: 'banana', score: 15 },
    ];
    await processQuickSubmit(db, { ...baseInput, words });
    expect(vi.mocked(savePlayerWord)).toHaveBeenCalledWith(
      expect.objectContaining({
        word: 'apple',
        language: 'en',
        gameCode: 'quick-classic',
        playerId: 'u1',
      })
    );
    expect(vi.mocked(savePlayerWord)).toHaveBeenCalledWith(
      expect.objectContaining({
        word: 'banana',
        language: 'en',
        gameCode: 'quick-classic',
        playerId: 'u1',
      })
    );
  });

  it('silently handles word save failures', async () => {
    const { db } = makeDb();
    vi.mocked(savePlayerWord).mockRejectedValue(new Error('Save failed'));
    const words = [{ word: 'apple', score: 10 }];
    // Should not throw
    const out = await processQuickSubmit(db, { ...baseInput, words });
    expect(out.scorePct).toBe(68); // Still processes normally
  });
});

describe('processQuickSubmit — one reward per round', () => {
  it('a board this player already submitted pays no coins or XP and adds no result', async () => {
    const { db, rpc, chain } = makeDb('row-1', [{ count: 1, error: null }, { count: 0, error: null }]);
    const out = await processQuickSubmit(db, baseInput);
    expect(out.coins).toBe(0);
    expect(out.xp).toBe(0);
    expect(out.luck).toBeNull();
    expect(vi.mocked(awardCoinsServer)).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalledWith('increment_player_xp', expect.anything());
    expect(chain.insert).not.toHaveBeenCalled();
    expect(out.scorePct).toBe(68);
  });

  it('a round another request saved a moment ago pays nothing and answers like a repeat', async () => {
    const { db, rpc, chain } = makeDb();
    chain.insert.mockReturnValueOnce({
      select: () => ({ single: async () => ({ data: null, error: { code: '23505', message: 'duplicate key' } }) }),
    });
    const out = await processQuickSubmit(db, baseInput);
    expect(out).toMatchObject({ coins: 0, xp: 0, luck: null, scorePct: 68, percentileToday: 73 });
    expect(vi.mocked(awardCoinsServer)).not.toHaveBeenCalled();
    expect(savePlayerWord).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalledWith('increment_player_xp', expect.anything());
  });

  it('a result within 20 seconds of the last one pays nothing', async () => {
    const { db, chain } = makeDb('row-1', [{ count: 0, error: null }, { count: 1, error: null }]);
    const out = await processQuickSubmit(db, baseInput);
    expect(out.coins).toBe(0);
    expect(chain.insert).not.toHaveBeenCalled();
    expect(chain.gt).toHaveBeenCalledWith('created_at', expect.any(String));
  });

  const tenBoards = (db: never) =>
    Promise.all(Array.from({ length: 10 }, (_, i) => processQuickSubmit(db, { ...baseInput, seed: `s${i}` })));

  it('pays one of ten different boards sent at the same moment', async () => {
    claims.up = true;
    const { db, chain } = makeDb();
    const rounds = await tenBoards(db);
    expect(rounds.filter((r) => r.coins > 0)).toHaveLength(1);
    expect(vi.mocked(awardCoinsServer)).toHaveBeenCalledTimes(1);
    expect(chain.insert).toHaveBeenCalledTimes(1);
  });

  it('leaves the decision to the saved rounds while Redis is away', async () => {
    const { db } = makeDb();
    expect((await tenBoards(db)).filter((r) => r.coins > 0)).toHaveLength(10);
    const after = makeDb('row-1', [{ count: 0, error: null }, { count: 1, error: null }]);
    expect((await processQuickSubmit(after.db, baseInput)).coins).toBe(0);
  });

  it('a repeated board does not use up the pause', async () => {
    claims.up = true;
    const repeat = makeDb('row-1', [{ count: 1, error: null }, { count: 0, error: null }]);
    await processQuickSubmit(repeat.db, baseInput);
    expect((await processQuickSubmit(makeDb().db, { ...baseInput, seed: 'next' })).coins).toBeGreaterThan(0);
  });

  it.each(['23505', '57014'])('a round that could not be saved (%s) does not block the next one', async (code) => {
    claims.up = true;
    const failing = makeDb();
    failing.chain.insert.mockReturnValueOnce({ select: () => ({ single: async () => ({ data: null, error: { code, message: 'x' } }) }) });
    await processQuickSubmit(failing.db, baseInput).catch(() => undefined);
    expect((await processQuickSubmit(makeDb().db, { ...baseInput, seed: 'next' })).coins).toBeGreaterThan(0);
  });

  it('a failed check still pays the round', async () => {
    const { db } = makeDb('row-1', [{ count: null, error: { message: 'timeout' } }, { count: null, error: { message: 'timeout' } }]);
    const out = await processQuickSubmit(db, baseInput);
    expect(out.coins).toBe(quickPlayCoinsFor(68));
    expect(vi.mocked(awardCoinsServer)).toHaveBeenCalledTimes(1);
  });
});

describe('processQuickSubmit — what reaches Sentry (warn and error do, info does not)', () => {
  const ok = { count: 0, error: null };
  const hit = { count: 1, error: null };

  it.each([
    ['replayed board', [hit, ok]],
    ['too soon', [ok, hit]],
  ])('an expected refusal (%s) is logged at info', async (reason, counts) => {
    const info = vi.spyOn(logger, 'info');
    const warn = vi.spyOn(logger, 'warn');
    const error = vi.spyOn(logger, 'error');
    await processQuickSubmit(makeDb('row-1', counts).db, baseInput);
    expect(info).toHaveBeenCalledWith('QUICK_PLAY', expect.stringContaining(reason));
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it('a failed reward check is still an error', async () => {
    const error = vi.spyOn(logger, 'error');
    const failed = { count: null, error: { message: 'timeout' } };
    await processQuickSubmit(makeDb('row-1', [failed, ok]).db, baseInput);
    expect(error).toHaveBeenCalledWith('QUICK_PLAY', expect.stringContaining('reward check failed'));
  });
});

describe('processQuickSubmit — pct against the 60-second par', () => {
  it('scores against parScore when the round has one (perfect stays the cheat ceiling)', async () => {
    const { buildQuickRound } = await import('../quickPlayRound');
    vi.mocked(buildQuickRound).mockResolvedValueOnce({
      mode: 'classic', seed: 's', language: 'en', durationSec: 60, grid: [['a']], words: ['cat'],
      perfectScore: 20000, parScore: 250, parWords: 25,
    } as never);
    const { db, chain } = makeDb();
    const out = await processQuickSubmit(db, { ...baseInput, score: 125 });
    expect(out.scorePct).toBe(50);
    expect(chain.insert).toHaveBeenCalledWith(expect.objectContaining({ score_pct: 50 }));
  });

  it('a round above par caps at 100% instead of being rejected', async () => {
    const { buildQuickRound } = await import('../quickPlayRound');
    vi.mocked(buildQuickRound).mockResolvedValueOnce({
      mode: 'classic', seed: 's', language: 'en', durationSec: 60, grid: [['a']], words: ['cat'],
      perfectScore: 20000, parScore: 250, parWords: 25,
    } as never);
    const { db } = makeDb();
    const out = await processQuickSubmit(db, { ...baseInput, score: 900 });
    expect(out.scorePct).toBe(100);
  });
});

describe('quickPlayCoinsFor', () => {
  it('flat completion + pct, capped 200', () => {
    expect(quickPlayCoinsFor(0)).toBe(25);
    expect(quickPlayCoinsFor(68)).toBe(93);
    expect(quickPlayCoinsFor(100)).toBe(125);
  });
});

describe('processQuickSubmit — level-ups', () => {
  function levelDb(currentLevel: number, newLevel: number) {
    const made = makeDb();
    made.chain.maybeSingle = vi.fn().mockResolvedValue({ data: { current_level: currentLevel }, error: null });
    made.rpc.mockImplementation((name: string) => {
      if (name === 'quick_play_percentile_today') return Promise.resolve({ data: 73, error: null });
      if (name === 'increment_player_xp') return Promise.resolve({ data: [{ new_level: newLevel, xp_granted: 40 }], error: null });
      return Promise.resolve({ data: null, error: null });
    });
    return made;
  }

  it('returns the level-up when the XP crossed a level', async () => {
    const { db } = levelDb(4, 5);
    const out = await processQuickSubmit(db, baseInput);
    expect(out.levelUp).toEqual({ oldLevel: 4, newLevel: 5 });
  });

  it('returns null when the level did not change', async () => {
    const { db } = levelDb(5, 5);
    const out = await processQuickSubmit(db, baseInput);
    expect(out.levelUp).toBeNull();
  });
});

describe('processQuickSubmit — Quick Rank points', () => {
  it('adds up every saved round without asking the database for an aggregate', async () => {
    const { db, chain } = makeDb();
    const first = Array.from({ length: 1000 }, () => ({ score_pct: 1 }));
    chain.range
      .mockResolvedValueOnce({ data: first, count: 1002, error: null })
      .mockResolvedValueOnce({ data: [{ score_pct: '30' }, { score_pct: 20 }], count: null, error: null });
    const out = await processQuickSubmit(db, baseInput);
    expect(out.totalPoints).toBe(1050);
    expect(chain.range).toHaveBeenNthCalledWith(1, 0, 999);
    expect(chain.range).toHaveBeenNthCalledWith(2, 1000, 1999);
    expect(chain.select.mock.calls.some((call: unknown[]) => String(call[0]).includes('.sum()'))).toBe(false);
  });

  it('does not report a partial rank total when a later page fails', async () => {
    const { db, chain } = makeDb();
    chain.range
      .mockResolvedValueOnce({ data: [{ score_pct: 50 }], count: 2, error: null })
      .mockResolvedValueOnce({ data: null, count: null, error: { message: 'down' } });
    const out = await processQuickSubmit(db, baseInput);
    expect(out.totalPoints).toBe(0);
    expect(out.scorePct).toBe(68);
  });
});
