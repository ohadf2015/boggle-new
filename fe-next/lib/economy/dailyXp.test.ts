import { beforeEach, describe, expect, it, vi } from 'vitest';

const counters = new Map<string, number>();
let redis: Record<'incrby' | 'expire' | 'get' | 'del', ReturnType<typeof vi.fn>> | null;
vi.mock('@/backend/redis/connection', () => ({ getSharedRedisClient: () => redis }));

import logger from '@/utils/logger';
import { DAILY_XP_CAPS, grantDailyXp, takeDailyXp } from './dailyXp';

const DAY = new Date('2027-01-01T12:00:00Z');

beforeEach(() => {
  counters.clear();
  redis = {
    incrby: vi.fn(async (key: string, by: number) => {
      counters.set(key, (counters.get(key) ?? 0) + by);
      return counters.get(key);
    }),
    expire: vi.fn(async () => 1),
    get: vi.fn(async (key: string) => (counters.has(key) ? String(counters.get(key)) : null)),
    del: vi.fn(async (key: string) => (counters.delete(key) ? 1 : 0)),
  };
});

describe('takeDailyXp', () => {
  it('keeps the totals the database used: 20,000 profile and 10,000 lesson', () => {
    expect(DAILY_XP_CAPS).toEqual({ profile: 20_000, lesson: 10_000 });
  });

  it('grants in full, then the part that still fits, then nothing', async () => {
    expect(await takeDailyXp('u1', 'profile', 19_900, DAY)).toBe(19_900);
    expect(await takeDailyXp('u1', 'profile', 150, DAY)).toBe(100);
    expect(await takeDailyXp('u1', 'profile', 150, DAY)).toBe(0);
  });

  it('counts each player, kind and UTC day apart', async () => {
    await takeDailyXp('u1', 'lesson', 10_000, DAY);
    expect(await takeDailyXp('u1', 'lesson', 50, DAY)).toBe(0);
    expect(await takeDailyXp('u1', 'profile', 50, DAY)).toBe(50);
    expect(await takeDailyXp('u2', 'lesson', 50, DAY)).toBe(50);
    expect(await takeDailyXp('u1', 'lesson', 50, new Date('2027-01-02T00:00:00Z'))).toBe(50);
  });

  it('shares the day between rounds sent at the same moment', async () => {
    const grants = await Promise.all(Array.from({ length: 5 }, () => takeDailyXp('u1', 'lesson', 3_000, DAY)));
    expect(grants.reduce((a, b) => a + b, 0)).toBe(10_000);
  });

  it('lets a round through when the counter is down', async () => {
    redis!.incrby.mockRejectedValue(new Error('down'));
    expect(await takeDailyXp('u1', 'profile', 80, DAY)).toBe(80);
    redis = null;
    expect(await takeDailyXp('u1', 'profile', 80, DAY)).toBe(80);
  });
});

describe('grantDailyXp', () => {
  const today = () => new Date().toISOString().slice(0, 10);
  /** Counts each grant on the profile, as increment_player_xp does. */
  function database(daily: { daily_xp_earned: number; daily_xp_date: string } | null = null) {
    const row = { daily_xp_earned: 0, daily_xp_date: today(), ...daily };
    const read = vi.fn(async () => ({ data: { ...row } as typeof row | null, error: null as { message: string } | null }));
    const rpc = vi.fn(async (_fn: string, args: Record<string, unknown>) => {
      const amount = args.p_xp_amount as number;
      row.daily_xp_earned = (row.daily_xp_date === today() ? row.daily_xp_earned : 0) + amount;
      row.daily_xp_date = today();
      return { data: [{ new_total_xp: 500, new_level: 2, xp_granted: amount }], error: null };
    });
    const query = { select: () => query, eq: () => query, maybeSingle: read };
    return { admin: { rpc, from: () => query } as never, rpc, read, row };
  }

  it('reports what the database granted', async () => {
    const { admin, rpc } = database();
    expect(await grantDailyXp(admin, 'u1', 40)).toMatchObject({ xpEarned: 40, newTotalXp: 500 });
    expect(rpc).toHaveBeenCalledWith('increment_player_xp', { p_player_id: 'u1', p_xp_amount: 40 });
  });

  it('grants nothing without a service client', async () => {
    expect(await grantDailyXp(null, 'u1', 40)).toBeNull();
  });

  it.each([
    ['gone', () => { redis = null; }],
    ['failing', () => { redis!.incrby.mockRejectedValue(new Error('down')); }],
  ])('still pays and still stops at the day limit while Redis is %s', async (_name, breakRedis) => {
    breakRedis();
    const { admin, row } = database({ daily_xp_earned: 19_900, daily_xp_date: today() });
    expect((await grantDailyXp(admin, 'u1', 60))?.xpEarned).toBe(60);
    expect((await grantDailyXp(admin, 'u1', 60))?.xpEarned).toBe(40);
    expect(await grantDailyXp(admin, 'u1', 60)).toBeNull();
    expect(row.daily_xp_earned).toBe(20_000);
  });

  it('remembers what was paid without Redis once it is back', async () => {
    const working = redis;
    redis = null;
    const { admin } = database();
    await grantDailyXp(admin, 'u1', 19_950);
    redis = working;
    expect((await grantDailyXp(admin, 'u1', 80))?.xpEarned).toBe(50);
    expect(await grantDailyXp(admin, 'u1', 80)).toBeNull();
  });

  it('starts over the next day, and pays when the day total cannot be read', async () => {
    const { admin, read } = database({ daily_xp_earned: 20_000, daily_xp_date: '2020-01-01' });
    expect((await grantDailyXp(admin, 'u1', 40))?.xpEarned).toBe(40);
    read.mockResolvedValueOnce({ data: null, error: { message: 'timeout' } });
    expect((await grantDailyXp(admin, 'u1', 40))?.xpEarned).toBe(40);
  });

  const failOnce = (rpc: ReturnType<typeof database>['rpc']) =>
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'timeout' } } as never);

  it('pays XP that could not be paid with the next round, once', async () => {
    const { admin, rpc } = database();
    failOnce(rpc);
    expect(await grantDailyXp(admin, 'u1', 40)).toBeNull();
    const next = await Promise.all([grantDailyXp(admin, 'u1', 10), grantDailyXp(admin, 'u1', 10)]);
    expect(next.reduce((sum, g) => sum + (g?.xpEarned ?? 0), 0)).toBe(60);
    expect((await grantDailyXp(admin, 'u1', 10))?.xpEarned).toBe(10);
  });

  it('keeps adding up over several failures and does not count them toward the day', async () => {
    const { admin, rpc } = database();
    for (let i = 0; i < 3; i++) {
      failOnce(rpc);
      await grantDailyXp(admin, 'u1', 6_000);
    }
    expect((await grantDailyXp(admin, 'u1', 100))?.xpEarned).toBe(18_100);
  });

  it('keeps the XP when the payment throws or the service client is missing', async () => {
    const { admin, rpc } = database();
    rpc.mockRejectedValueOnce(new Error('offline'));
    await grantDailyXp(admin, 'u1', 40);
    await grantDailyXp(null, 'u1', 5);
    expect((await grantDailyXp(admin, 'u1', 10))?.xpEarned).toBe(55);
  });

  it('logs the player and the amount when Redis is gone as well', async () => {
    redis = null;
    const { admin, rpc } = database();
    failOnce(rpc);
    const error = vi.spyOn(logger, 'error');
    await grantDailyXp(admin, 'u1', 40);
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/40 XP not paid to u1 .*by hand/));
  });
});
