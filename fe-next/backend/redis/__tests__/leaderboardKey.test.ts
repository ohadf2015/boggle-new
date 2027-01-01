import { beforeEach, describe, expect, it, vi } from 'vitest';

const stored = vi.hoisted(() => new Map<string, string>());
const client = vi.hoisted(() => {
  const del = (key: string) => stored.delete(key);
  return {
    get: async (key: string) => stored.get(key) ?? null,
    setex: async (key: string, _ttl: number, value: string) => stored.set(key, value),
    del: async (key: string) => del(key),
    scan: async () => ['0', []],
    pipeline: () => ({ del, exec: async () => [] }),
  };
});
vi.mock('../connection', () => ({ getRedisClient: () => client, isRedisAvailable: () => true }));

import { KEYS } from '../keys';
import {
  cacheLeaderboardTop100,
  getCachedLeaderboardTop100,
  invalidateLeaderboardCaches,
  invalidateUserLeaderboardCaches,
} from '../leaderboard';

const board = [{ player_id: 'p1' }];
const olderKey = (key: string) => key.replace(':full', '');

describe('the stored top 100', () => {
  beforeEach(() => stored.clear());

  it.each([undefined, 3])('has a key of its own, apart from the older one (season %s)', async (season) => {
    await cacheLeaderboardTop100(board, season);
    const key = KEYS.leaderboardTop(season);
    expect(olderKey(key)).not.toBe(key);
    expect([...stored.keys()]).toEqual([key]);
    expect(await getCachedLeaderboardTop100(season)).toEqual(board);

    stored.clear();
    stored.set(olderKey(key), JSON.stringify(board));
    expect(await getCachedLeaderboardTop100(season)).toBeNull();
  });

  it.each([
    ['one player changed', () => invalidateUserLeaderboardCaches(['p1'])],
    ['everything resets', () => invalidateLeaderboardCaches()],
  ])('is cleared under that key when %s', async (_name, clear) => {
    await cacheLeaderboardTop100(board);
    await clear();
    expect(await getCachedLeaderboardTop100()).toBeNull();
  });
});
