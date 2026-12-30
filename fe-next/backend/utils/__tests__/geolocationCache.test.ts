import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const redis = vi.hoisted(() => ({ get: vi.fn(), setex: vi.fn() }));
vi.mock('../../redisClient', () => ({ getRedisClient: () => redis }));

import { lookupIP } from '../geolocation';

const NL = { status: 'success', countryCode: 'NL', city: 'Amsterdam' };

describe('lookupIP cache', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    redis.get.mockReset();
    redis.setex.mockReset().mockResolvedValue('OK');
    fetchMock.mockReset().mockResolvedValue({ ok: true, json: async () => NL });
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('asks Redis once for a visitor it has already seen', async () => {
    redis.get.mockResolvedValue(JSON.stringify(NL));
    expect((await lookupIP('8.8.8.1')).countryCode).toBe('NL');
    expect((await lookupIP('8.8.8.1')).countryCode).toBe('NL');
    expect(redis.get).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('gives up on a stalled Redis after a second and still finds the country', async () => {
    redis.get.mockReturnValue(new Promise(() => {}));
    const found = lookupIP('8.8.8.2');
    await vi.advanceTimersByTimeAsync(1000);
    expect((await found).countryCode).toBe('NL');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
