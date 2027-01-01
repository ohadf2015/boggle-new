import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

const mockJson = vi.fn((data: unknown, init?: { status?: number }) => ({
  json: async () => data,
  status: init?.status ?? 200,
}));
vi.mock('next/server', () => ({
  NextRequest: vi.fn(),
  NextResponse: { json: (...args: unknown[]) => (mockJson as (...a: unknown[]) => unknown)(...args) },
}));

vi.mock('@/utils/supabase/server', () => ({
  createClient: vi.fn(),
}));

vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}));

vi.mock('@/lib/auth/getAuthedUser', () => ({
  getAuthedUser: vi.fn(),
}));

vi.mock('@/utils/sentry', () => ({
  captureApiError: vi.fn(),
}));

vi.mock('@/lib/posthog', () => ({
  getPostHogServer: vi.fn(() => null),
}));

const redis = vi.hoisted(() => ({ incrby: vi.fn(), expire: vi.fn(), get: vi.fn() }));
vi.mock('@/backend/redis/connection', () => ({ getSharedRedisClient: () => redis }));

import { GET, POST } from '../route';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';

const mockGetAuthedUser = getAuthedUser as any;
const mockCreateClient = createClient as any;
const mockCreateAdminClient = createAdminClient as any;

const USER_ID = '11111111-2222-3333-4444-555555555555';

const req = (body?: unknown) =>
  ({
    url: 'https://www.lexiclash.live/api/coins',
    json: async () => body,
  } as any);

beforeEach(() => {
  vi.clearAllMocks();
  redis.incrby.mockImplementation(async (_key: string, n: number) => n);
  redis.get.mockResolvedValue(null);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('GET /api/coins', () => {
  it('returns 401 when not authenticated', async () => {
    mockGetAuthedUser.mockResolvedValueOnce(null);
    const res = await GET(req());
    expect(res.status).toBe(401);
  });

  it('returns user coin balance when authenticated', async () => {
    mockGetAuthedUser.mockResolvedValueOnce({
      id: USER_ID,
      email: 'test@test.com',
      role: 'authenticated',
    });

    mockCreateClient.mockResolvedValueOnce({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() =>
              Promise.resolve({
                data: { total_coins: 1000, lifetime_coins_earned: 5000 },
                error: null,
              })
            ),
          })),
        })),
      })),
    });

    const res = await GET(req());
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toEqual({ coins: 1000, lifetime: 5000 });
  });

  it('uses getAuthedUser helper for fast auth on GET (not auth.getUser)', async () => {
    mockGetAuthedUser.mockResolvedValueOnce({
      id: USER_ID,
      email: 'test@test.com',
      role: 'authenticated',
    });

    mockCreateClient.mockResolvedValueOnce({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() =>
              Promise.resolve({
                data: { total_coins: 500, lifetime_coins_earned: 2000 },
                error: null,
              })
            ),
          })),
        })),
      })),
    });

    const res = await GET(req());
    expect(res.status).toBe(200);
    // Verify getAuthedUser was called (fast path)
    expect(mockGetAuthedUser).toHaveBeenCalledWith(expect.any(Object));
  });

  it('returns 500 on database query error', async () => {
    mockGetAuthedUser.mockResolvedValueOnce({
      id: USER_ID,
      email: 'test@test.com',
      role: 'authenticated',
    });

    mockCreateClient.mockResolvedValueOnce({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() =>
              Promise.resolve({
                data: null,
                error: new Error('DB error'),
              })
            ),
          })),
        })),
      })),
    });

    const res = await GET(req());
    expect(res.status).toBe(500);
  });
});

describe('POST /api/coins', () => {
  it('returns 401 when not authenticated via auth.getUser', async () => {
    mockCreateClient.mockResolvedValueOnce({
      auth: {
        getUser: vi.fn(() => ({ data: { user: null } })),
      },
    });

    const res = await POST(req({ amount: 100, reason: 'Daily Challenge' }));
    expect(res.status).toBe(401);
  });

  it('POST still uses direct auth.getUser (not getAuthedUser helper)', async () => {
    const mockGetUser = vi.fn(() => ({ data: { user: { id: USER_ID } } }));
    mockCreateClient.mockResolvedValueOnce({ auth: { getUser: mockGetUser } });
    mockCreateAdminClient.mockReturnValueOnce({
      rpc: vi.fn(() => Promise.resolve({ data: [{ success: true, new_balance: 1500, error_message: null }], error: null })),
    });

    const res = await POST(req({ amount: 100, reason: 'Daily Challenge' }));
    expect(res.status).toBe(200);
    expect(mockGetUser).toHaveBeenCalled();
  });

  it.each([
    ['sync_coins', 'Daily Challenge'],
    ['award_ad_coins', 'Watched Ad'],
  ])('credits through the service-role client (%s is not executable by signed-in users)', async (rpcName, reason) => {
    const userRpc = vi.fn();
    const adminRpc = vi.fn(() => Promise.resolve({ data: [{ success: true, new_balance: 1500, error_message: null }], error: null }));
    mockCreateClient.mockResolvedValueOnce({ auth: { getUser: vi.fn(() => ({ data: { user: { id: USER_ID } } })) }, rpc: userRpc });
    mockCreateAdminClient.mockReturnValueOnce({ rpc: adminRpc });

    const res = await POST(req({ amount: 100, reason }));

    expect(res.status).toBe(200);
    expect(userRpc).not.toHaveBeenCalled();
    expect(adminRpc).toHaveBeenCalledWith(rpcName, expect.objectContaining({ p_user_id: USER_ID, p_amount: 100 }));
  });

  it('returns 500 when the service-role client is unavailable', async () => {
    mockCreateClient.mockResolvedValueOnce({ auth: { getUser: vi.fn(() => ({ data: { user: { id: USER_ID } } })) } });
    mockCreateAdminClient.mockReturnValueOnce(null);

    const res = await POST(req({ amount: 100, reason: 'Daily Challenge' }));
    expect(res.status).toBe(500);
  });

  const post = async (body: unknown) => {
    const rpc = vi.fn(async () => ({ data: [{ success: true, new_balance: 1, error_message: null }], error: null }));
    mockCreateClient.mockResolvedValueOnce({ auth: { getUser: vi.fn(() => ({ data: { user: { id: USER_ID } } })) } });
    mockCreateAdminClient.mockReturnValueOnce({ rpc });
    return { res: await POST(req(body)), rpc };
  };

  it.each([
    ['an unknown reason', { amount: 5, reason: 'x' }],
    ['more than one game pays', { amount: 501, reason: 'Single Player Game' }],
    ['more than one ad pays', { amount: 251, reason: 'Watched Ad' }],
    ['a fraction', { amount: 1.5, reason: 'Daily Challenge' }],
  ])('refuses %s', async (_name, body) => {
    const { res, rpc } = await post(body);
    expect(res.status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each(['Daily Challenge', 'Single Player Game', 'Multiplayer Game', 'Double Gold Ad', 'Brain Drill', 'Combo Milestone', 'blast_legacy_earn'])(
    'pays %s',
    async (reason) => {
      expect((await post({ amount: 5, reason })).res.status).toBe(200);
    },
  );

  it('stops paying past the daily ceiling, and pays when the counter is down', async () => {
    redis.incrby.mockResolvedValueOnce(100).mockResolvedValueOnce(40_001);
    const over = await post({ amount: 100, reason: 'Daily Challenge' });
    expect(over.res.status).toBe(400);
    expect(over.rpc).not.toHaveBeenCalled();

    redis.incrby.mockRejectedValueOnce(new Error('down'));
    expect((await post({ amount: 100, reason: 'Daily Challenge' })).res.status).toBe(200);
  });

  it('stops one reason past its own daily limit while the others still pay', async () => {
    const totals = new Map<string, number>();
    redis.incrby.mockImplementation(async (key: string, n: number) => {
      totals.set(key, (totals.get(key) ?? 0) + n);
      return totals.get(key);
    });
    const claim = async (reason: string) => (await post({ amount: 100, reason })).res.status;
    for (let i = 0; i < 30; i++) expect(await claim('Brain Drill')).toBe(200);
    expect(await claim('Brain Drill')).toBe(400);
    expect(await claim('Daily Challenge')).toBe(200);
  });

  it.each([
    ['Single Player Game', 500, 25_000],
    ['Multiplayer Game', 500, 25_000],
    ['blast_legacy_earn', 500, 25_000],
    ['Double Gold Ad', 500, 15_000],
  ])('pays %s up to its own day total', async (reason, amount, perDay) => {
    redis.incrby.mockResolvedValueOnce(perDay);
    expect((await post({ amount, reason })).res.status).toBe(200);
    redis.incrby.mockResolvedValueOnce(perDay + 1);
    expect((await post({ amount, reason })).res.status).toBe(400);
  });

  it.each([
    ['there is room', null, '300', true],
    ['it fills the day exactly', '14700', '39700', true],
    ['the doubling total is used up', '14701', '20000', false],
    ['the day total is used up', '0', '39701', false],
  ])('says whether doubling a game still pays when %s', async (_name, doubled, total, canDouble) => {
    redis.get.mockImplementation(async (key: string) => (key.endsWith(':Double Gold Ad') ? doubled : total));
    const { res } = await post({ amount: 300, reason: 'Single Player Game' });
    expect((await res.json()).canDouble).toBe(canDouble);
  });

  it('offers the double when the counter cannot be read', async () => {
    redis.get.mockRejectedValue(new Error('down'));
    const { res } = await post({ amount: 300, reason: 'Single Player Game' });
    expect((await res.json()).canDouble).toBe(true);
  });

  it('spends are not limited to known reasons', async () => {
    const { res } = await post({ amount: -60, reason: 'Reveal word' });
    expect(res.status).toBe(200);
    expect(redis.incrby).not.toHaveBeenCalled();
  });
});
