import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, unknown>;
const store = vi.hoisted(() => ({ profiles: [] as Record<string, unknown>[], referrals: [] as Record<string, unknown>[] }));
const rpc = vi.hoisted(() => vi.fn(async (_name: string, _args: Record<string, unknown>): Promise<{ data: null; error: { message: string } | null }> => ({ data: null, error: null })));
const inserted = vi.hoisted(() => vi.fn());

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
    insert: (row: Row) => { inserted(name, row); return b; },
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
import { captureApiError } from '@/utils/sentry';
import { POST as claimCode } from '../route';
import { POST as reachMilestone } from '../milestone/route';

const request = (body: unknown) => new NextRequest('http://localhost/api/referral', { method: 'POST', body: JSON.stringify(body) });
const payments = () => rpc.mock.calls.filter(([name]) => name === 'sync_coins').length;
const fiveAtOnce = (send: () => Promise<Response>) => Promise.all(Array.from({ length: 5 }, send));

describe('referral rewards', () => {
  beforeEach(() => {
    rpc.mockClear();
    inserted.mockClear();
    vi.mocked(captureApiError).mockClear();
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

  const ALL = ['first_game_played', 'five_games_played', 'ten_games_played'];
  const paidFor = () => rpc.mock.calls.filter(([name]) => name === 'sync_coins').map(([, args]) => args.p_reason).sort();
  const reasons = (names: string[]) => names.map((name) => `referral_milestone_${name}`).sort();
  const played = (games: number) => Object.assign(store.profiles[1], { referred_by: 'friend', total_games: games });
  const report = async (milestone: string) => (await reachMilestone(request({ milestone }))).json();

  it.each([['first_game_played', 1], ['five_games_played', 5], ['ten_games_played', 10]])('pays %s only from game %i on, and then once', async (milestone, games) => {
    played(games - 1);
    expect((await report(milestone)).success).toBe(false);
    expect(paidFor()).not.toContain(`referral_milestone_${milestone}`);

    played(games);
    await fiveAtOnce(() => reachMilestone(request({ milestone })));
    await report(milestone);
    expect(paidFor()).toEqual(reasons(ALL.slice(0, ALL.indexOf(milestone) + 1)));
  });

  const orders = ALL.flatMap((a) => ALL.filter((b) => b !== a).map((b) => [a, b, ALL.find((c) => c !== a && c !== b)!]));
  it.each(orders)('pays each milestone once for %s, %s, %s, each sent twice', async (...order) => {
    played(12);
    for (const milestone of order) { await report(milestone); await report(milestone); }
    for (const milestone of order) await report(milestone);
    expect(paidFor()).toEqual(reasons(ALL));
    expect(store.referrals[0].referred_games_played).toBe(12);
  });

  it('pays each milestone once as the games come in, and never lowers the count', async () => {
    let count = 0;
    for (let games = 0; games <= 12; games++) {
      played(games);
      for (const milestone of [...ALL].reverse()) {
        await report(milestone);
        expect(store.referrals[0].referred_games_played as number).toBeGreaterThanOrEqual(count);
        count = store.referrals[0].referred_games_played as number;
      }
    }
    expect(paidFor()).toEqual(reasons(ALL));
  });

  it('reports a failed XP grant without writing the profile, and goes on with the coins', async () => {
    played(1);
    Object.assign(store.profiles[0], { total_xp: 100, referral_reward_xp: 0 });
    const before = structuredClone(store.profiles);
    rpc.mockImplementationOnce(async () => ({ data: null, error: { message: 'answer lost' } }));

    expect((await report('first_game_played')).success).toBe(true);
    expect(rpc.mock.calls[0][0]).toBe('increment_profile_xp');
    expect(store.profiles).toEqual(before);
    expect(captureApiError).toHaveBeenCalledWith(expect.objectContaining({ message: 'answer lost' }), '/api/referral/milestone', expect.anything());
    expect(paidFor()).toEqual(reasons(['first_game_played']));
    expect(inserted).toHaveBeenCalledWith('referral_rewards', expect.objectContaining({ reward_type: 'milestone_first_game_played' }));
  });
});
