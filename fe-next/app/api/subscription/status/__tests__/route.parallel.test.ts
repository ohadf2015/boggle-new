import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Given a status read that touches several independent tables,
// When the route runs, Then those reads overlap instead of queueing one after another.
const getAuthedUser = vi.fn(async (..._a: unknown[]) => ({ id: 'u1', email: 't@x.org' }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: (...a: unknown[]) => getAuthedUser(...a) }));
const checkTeacherSubscription = vi.fn();
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: (...a: unknown[]) => checkTeacherSubscription(...a) }));
vi.mock('@/lib/polar', () => ({ getPolarClient: () => ({ createCustomerPortalUrl: async () => 'https://polar.sh/portal' }) }));

const DELAY_MS = 30;
let inFlight = 0;
let maxInFlight = 0;
const tablesRead: string[] = [];

function slow<T>(table: string, value: T): Promise<T> {
  tablesRead.push(table);
  inFlight += 1;
  maxInFlight = Math.max(maxInFlight, inFlight);
  return new Promise((resolve) => setTimeout(() => { inFlight -= 1; resolve(value); }, DELAY_MS));
}

vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      const result = () => slow(table, table === 'classroom_rounds'
        ? { count: 1, error: null }
        : { data: table === 'teacher_access_requests' ? { trial_expires_at: new Date(Date.now() + 86_400_000).toISOString() } : [], error: null });
      const chain: Record<string, unknown> = {};
      for (const m of ['select', 'eq', 'order', 'contains', 'limit']) chain[m] = () => chain;
      chain.maybeSingle = result;
      chain.gte = result;
      // A bare `await` on the chain (no terminal call) resolves like the real query builder.
      chain.then = (res: (v: unknown) => unknown, rej: (e: unknown) => unknown) => result().then(res, rej);
      return chain;
    },
  }),
}));

import { GET } from '../route';

const free = {
  has_pro: false, tier: 'free', status: 'active', source: 'polar', grant_expired: false,
  current_period_end: null, cancel_at_period_end: false,
};
const req = () => new NextRequest('http://localhost/api/subscription/status');

describe('GET /api/subscription/status — independent reads overlap', () => {
  beforeEach(() => {
    inFlight = 0;
    maxInFlight = 0;
    tablesRead.length = 0;
    getAuthedUser.mockClear();
    checkTeacherSubscription.mockResolvedValue(free);
  });

  it('runs the trial marker, access-trial and pending-checkout reads at the same time', async () => {
    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(maxInFlight).toBeGreaterThanOrEqual(3);
  });

  it('finishes in well under the sum of its reads', async () => {
    const started = Date.now();
    await GET(req());
    // Serial this is 6 reads x 30ms = 180ms+; overlapped it is about 3 rounds.
    expect(Date.now() - started).toBeLessThan(DELAY_MS * 5);
  });

  it('is a read: it verifies the session locally instead of paying a remote auth round-trip', async () => {
    await GET(req());
    const opts = getAuthedUser.mock.calls[0]?.[1] as { writes?: boolean } | undefined;
    expect(opts?.writes).not.toBe(true);
  });
});
