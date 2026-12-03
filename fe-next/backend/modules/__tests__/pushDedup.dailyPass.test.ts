import { describe, it, expect, vi, beforeEach } from 'vitest';

const { set } = vi.hoisted(() => ({ set: vi.fn() }));
let redis: { set: typeof set } | null = { set };
vi.mock('../../redis/connection', () => ({ getRedisClient: () => redis }));
vi.mock('../../utils/logger', () => ({ default: { warn: vi.fn() } }));

import { claimDailyPassPush } from '../pushDedup';

describe('claimDailyPassPush', () => {
  beforeEach(() => { set.mockReset(); redis = { set }; });

  it('first claim of the day wins, later ones are refused', async () => {
    set.mockResolvedValueOnce('OK').mockResolvedValueOnce(null);
    expect(await claimDailyPassPush('u1', '2026-12-03')).toBe(true);
    expect(await claimDailyPassPush('u1', '2026-12-03')).toBe(false);
    expect(set).toHaveBeenCalledWith('push:daily_pass:2026-12-03:u1', '1', 'EX', expect.any(Number), 'NX');
  });

  it('without Redis, leaves the decision to the stored-notice check', async () => {
    redis = null;
    expect(await claimDailyPassPush('u1', '2026-12-03')).toBe(true);
  });
});
