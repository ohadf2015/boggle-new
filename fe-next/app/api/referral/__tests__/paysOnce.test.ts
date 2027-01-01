import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, unknown>;
const store = vi.hoisted(() => ({ profiles: [] as Record<string, unknown>[], referrals: [] as Record<string, unknown>[] }));
const rpc = vi.hoisted(() => vi.fn(async (_name: string, _args: Record<string, unknown>) => ({ data: null, error: null })));

/** Rows in memory: a write applies to the rows its filters match when it runs, as one statement does. */
function table(name: string) {
  const rows = (store as Record<string, Row[]>)[name] ?? [];
  const filters: Array<(r: Row) => boolean> = [];
  let patch: Row | null = null;
  const run = () => {
    const hit = rows.filter((r) => filters.every((f) => f(r)));
    if (patch) hit.forEach((r) => Object.assign(r, patch));
    return hit.map((r) => ({ ...r }));
  };
  const b: Record<string, unknown> = {
    select: () => b,
    update: (p: Row) => { patch = p; return b; },
    insert: () => b,
    eq: (c: string, v: unknown) => { filters.push((r) => r[c] === v); return b; },
    is: (c: string, v: unknown) => { filters.push((r) => (r[c] ?? null) === v); return b; },
    not: (c: string, _op: string, v: unknown) => { filters.push((r) => r[c] !== v); return b; },
    lt: (c: string, v: number) => { filters.push((r) => (r[c] as number) < v); return b; },
    single: async () => ({ data: run()[0] ?? null, error: null }),
    then: (ok: (v: unknown) => unknown) => Promise.resolve().then(() => ({ data: run(), error: null })).then(ok),
  };
  return b;
}

vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: 'new' } }, error: null }) }, from: table }),
}));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => ({ from: table, rpc }) }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { NextRequest } from 'next/server';
import { POST as claimCode } from '../route';
import { POST as reachMilestone } from '../milestone/route';

const request = (body: unknown) => new NextRequest('http://localhost/api/referral', { method: 'POST', body: JSON.stringify(body) });
const payments = () => rpc.mock.calls.filter(([name]) => name === 'sync_coins').length;
const fiveAtOnce = (send: () => Promise<Response>) => Promise.all(Array.from({ length: 5 }, send));

describe('referral rewards', () => {
  beforeEach(() => {
    rpc.mockClear();
    store.profiles = [
      { id: 'friend', referral_code: 'ABC123', referral_count: 0 },
      { id: 'new', referred_by: null, total_games: 2 },
    ];
    store.referrals = [{ id: 'r1', referrer_id: 'friend', referred_id: 'new', referred_first_game_played: false, referred_games_played: 0 }];
  });

  it('pays one signup for a code sent five times at once', async () => {
    const answers = await fiveAtOnce(() => claimCode(request({ referralCode: 'ABC123' })));
    expect(answers.filter((a) => a.status === 200)).toHaveLength(1);
    expect(payments()).toBe(1);
  });

  it.each(['first_game_played', 'five_games_played', 'ten_games_played'])('pays %s once, at once and again later', async (milestone) => {
    store.profiles[1].referred_by = 'friend';
    const answers = await fiveAtOnce(() => reachMilestone(request({ milestone })));
    expect(answers.every((a) => a.status === 200)).toBe(true);
    await reachMilestone(request({ milestone }));
    expect(payments()).toBe(1);
  });
});
