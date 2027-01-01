import { beforeEach, describe, expect, it, vi } from 'vitest';

const counters = new Map<string, number>();
let redis: { incrby: ReturnType<typeof vi.fn>; expire: ReturnType<typeof vi.fn> } | null;
vi.mock('@/backend/redis/connection', () => ({ getSharedRedisClient: () => redis }));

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
  const client = () => ({ rpc: vi.fn(async () => ({ data: [{ new_total_xp: 500, new_level: 2, xp_granted: 40 }], error: null })) });

  it('reports what the database granted', async () => {
    const admin = client();
    expect(await grantDailyXp(admin, 'u1', 40)).toMatchObject({ xpEarned: 40, newTotalXp: 500 });
    expect(admin.rpc).toHaveBeenCalledWith('increment_player_xp', { p_player_id: 'u1', p_xp_amount: 40 });
  });

  it('grants nothing without a service client, or once the day is full', async () => {
    expect(await grantDailyXp(null, 'u1', 40)).toBeNull();
    await takeDailyXp('u1', 'profile', 20_000);
    const admin = client();
    expect(await grantDailyXp(admin, 'u1', 40)).toBeNull();
    expect(admin.rpc).not.toHaveBeenCalled();
  });
});
