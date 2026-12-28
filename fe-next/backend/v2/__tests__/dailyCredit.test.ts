import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  quests: vi.fn(async () => {}),
  weekly: vi.fn(async () => {}),
  stats: vi.fn(async (_: { scoreToAdd: number }) => {}),
  entry: vi.fn(async () => {}),
  chest: vi.fn(async () => ({})),
  badges: vi.fn(async (..._: unknown[]) => []),
  pass: vi.fn(),
}));
vi.mock('../../modules/dailyMissionsManager', () => ({ completeDailyQuestsForResult: h.quests }));
vi.mock('../../modules/weeklyQuestManager', () => ({ updateQuestProgress: h.weekly }));
vi.mock('../../modules/supabase/leaderboard', () => ({ updateLeaderboardEntry: h.entry }));
vi.mock('../../routes/dailyChallenge/profileStats', () => ({ updateDailyProfileStats: h.stats }));
vi.mock('../../routes/dailyChallenge/settleDailyChest', () => ({ settleDailyChest: h.chest }));
vi.mock('../../routes/dailyChallenge/dailyAchievements', () => ({ grantDailyAchievements: h.badges }));
vi.mock('../../../lib/daily/dailyPassCheck', () => ({ scheduleDailyPassCheck: h.pass }));
vi.mock('../../utils/logger', () => ({ default: { error: vi.fn(), info: vi.fn(), warn: vi.fn() } }));

import { creditDailyBlast } from '../dailyCredit';

const slot = { day: '2026-12-29', lang: 'he' as const, game: 'run' as const };
const result = { name: 'Noa', look: { color: 0, hat: 0 }, score: 900, wave: 4, waves: 6, stars: [3, 2, 1], words: 21, longest: 6, won: false };

function db(over: { insertError?: { code: string; message: string }; hunt?: unknown[]; ahead?: number } = {}) {
  const rows: Record<string, unknown>[] = [];
  const query = (answer: unknown) => {
    const q: Record<string, unknown> = {};
    for (const k of ['select', 'eq', 'gt', 'not', 'limit']) q[k] = () => q;
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve(answer).then(ok);
    return q;
  };
  return {
    rows,
    from: (table: string) => ({
      ...query(table === 'daily_word_hunt_attempts' ? { data: over.hunt ?? [] } : { count: over.ahead ?? 0 }),
      insert: async (row: Record<string, unknown>) => {
        if (over.insertError) return { error: over.insertError };
        rows.push(row);
        return { error: null };
      },
    }),
  };
}
const credit = (d: ReturnType<typeof db> | null, owner = {}, r = result, s: { day: string; lang: 'he'; game: 'run' | 'rarest' } = slot) =>
  creditDailyBlast(d as never, s as never, owner, r);

beforeEach(() => vi.clearAllMocks());

describe('what a finished daily Blast 3D counts for', () => {
  it('writes one row for an account and counts the day like Word Hunt did', async () => {
    const d = db();
    await credit(d, { user: 'u1', guest: 'g1' });
    expect(d.rows).toEqual([expect.objectContaining({ puzzle_date: '2026-12-29', language: 'he', player_id: 'u1', guest_fingerprint: null, score: 900, points: 600, wave: 4, waves: 6, stars: 6, won: false })]);
    expect(h.quests).toHaveBeenCalledWith('u1', expect.objectContaining({ mode: 'word-hunt', longestWordLength: 6, wordsFound: 21 }));
    expect(h.weekly).toHaveBeenCalledWith('u1', { dailyChallengesCompleted: 1 });
    expect(h.chest).toHaveBeenCalledTimes(1);
    expect(h.stats.mock.calls[0][0].scoreToAdd).toBeGreaterThan(0);
  });

  it('keeps a guest by the phone, with nothing for an account', async () => {
    const d = db();
    await credit(d, { guest: 'g1' });
    expect(d.rows[0]).toMatchObject({ player_id: null, guest_fingerprint: 'g1' });
    expect(h.pass).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ identity: 'g:g1', mode: 'word-hunt' }));
    expect(h.quests).not.toHaveBeenCalled();
    expect(h.stats).not.toHaveBeenCalled();
  });

  it('counts nothing twice when the day is already written down', async () => {
    await credit(db({ insertError: { code: '23505', message: 'duplicate' } }), { user: 'u1' });
    expect(h.quests).not.toHaveBeenCalled();
    expect(h.stats).not.toHaveBeenCalled();
    expect(h.pass).not.toHaveBeenCalled();
  });

  it('throws while the row is not stored, so it is asked again', async () => {
    await expect(credit(db({ insertError: { code: '57014', message: 'timeout' } }), { user: 'u1' })).rejects.toThrow('timeout');
    await expect(credit(null, { user: 'u1' })).rejects.toThrow();
    expect(h.quests).not.toHaveBeenCalled();
  });

  it('gives no second season points to somebody who also solved Word Hunt', async () => {
    await credit(db({ hunt: [{ id: 'w1' }] }), { user: 'u1' });
    expect(h.stats.mock.calls[0][0].scoreToAdd).toBe(0);
  });

  it('passes a podium place on, and none below it', async () => {
    await credit(db({ ahead: 1 }), { user: 'u1' });
    expect(h.badges.mock.calls[0][2]).toBe(2);
    await credit(db({ ahead: 3 }), { user: 'u1' });
    expect(h.badges.mock.calls[1][2]).toBeNull();
  });

  it('leaves out the other daily game, and people nobody knows', async () => {
    const d = db();
    await credit(d, { user: 'u1' }, result, { ...slot, game: 'rarest' });
    await credit(d, {});
    expect(d.rows).toEqual([]);
  });

  it('one failing extra does not undo the rest', async () => {
    h.quests.mockRejectedValueOnce(new Error('down'));
    await expect(credit(db(), { user: 'u1' })).resolves.toBeUndefined();
    expect(h.stats).toHaveBeenCalled();
    expect(h.chest).toHaveBeenCalled();
  });
});
