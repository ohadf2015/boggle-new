import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'u1', email: 't@x.org' }) }));
const checkTeacherSubscription = vi.fn();
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: (...a: unknown[]) => checkTeacherSubscription(...a) }));
vi.mock('@/lib/polar', () => ({ getPolarClient: () => ({ createCustomerPortalUrl: async () => 'https://polar.sh/portal' }) }));

let accessRow: { trial_expires_at: string | null } | null = null;
let accessError: unknown = null;
let realRounds: number | null = 1;
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === 'teacher_access_requests') {
        const chain: Record<string, unknown> = {};
        chain.select = () => chain;
        chain.eq = () => chain;
        chain.order = () => chain;
        chain.limit = () => chain;
        chain.maybeSingle = async () => ({ data: accessRow, error: accessError });
        return chain;
      }
      if (table === 'classroom_rounds') {
        const chain: Record<string, unknown> = {};
        chain.select = () => chain;
        chain.eq = () => chain;
        chain.gte = async () => (realRounds === null ? { count: null, error: { message: 'boom' } } : { count: realRounds, error: null });
        return chain;
      }
      const none = { limit: async () => ({ data: [], error: null }) };
      return { select: () => ({ eq: () => ({ contains: () => ({ not: () => none }), in: () => none }) }) };
    },
  }),
}));

import { GET } from '../route';

const free = {
  has_pro: false, tier: 'free', status: 'active', source: 'polar', grant_expired: false,
  current_period_end: null, cancel_at_period_end: false,
};
const req = () => new NextRequest('http://localhost/api/subscription/status');
const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

describe('GET /api/subscription/status — access trial', () => {
  beforeEach(() => {
    accessRow = null;
    accessError = null;
    realRounds = 1;
    checkTeacherSubscription.mockResolvedValue(free);
  });

  it('exposes the live access-trial end for a free teacher', async () => {
    const end = inDays(9);
    accessRow = { trial_expires_at: end };
    expect((await (await GET(req())).json()).access_trial_expires).toBe(end);
  });

  it('null once the access trial has ended', async () => {
    accessRow = { trial_expires_at: inDays(-1) };
    expect((await (await GET(req())).json()).access_trial_expires).toBeNull();
  });

  it('null for a teacher with no approved request, and when the read fails', async () => {
    expect((await (await GET(req())).json()).access_trial_expires).toBeNull();
    accessError = { message: 'boom' };
    accessRow = { trial_expires_at: inDays(5) };
    expect((await (await GET(req())).json()).access_trial_expires).toBeNull();
  });

  it('access_trial_ended: true only when an approved window is known to be over', async () => {
    accessRow = { trial_expires_at: inDays(-1) };
    expect((await (await GET(req())).json()).access_trial_ended).toBe(true);
    accessRow = { trial_expires_at: inDays(3) };
    expect((await (await GET(req())).json()).access_trial_ended).toBe(false);
    accessRow = null;
    expect((await (await GET(req())).json()).access_trial_ended).toBe(false);
  });

  it('a failed read never marks the trial as ended (keeps the standard offer)', async () => {
    accessError = { message: 'boom' };
    accessRow = { trial_expires_at: inDays(-1) };
    expect((await (await GET(req())).json()).access_trial_ended).toBe(false);
  });

  it('a Pro teacher is never told the access trial ended', async () => {
    accessRow = { trial_expires_at: inDays(-1) };
    checkTeacherSubscription.mockResolvedValue({ ...free, has_pro: true, tier: 'pro' });
    expect((await (await GET(req())).json()).access_trial_ended).toBe(false);
  });

  it('a Pro teacher is never queried or told about an access trial', async () => {
    accessRow = { trial_expires_at: inDays(5) };
    checkTeacherSubscription.mockResolvedValue({ ...free, has_pro: true, tier: 'pro' });
    expect((await (await GET(req())).json()).access_trial_expires).toBeNull();
  });

  it('never ran a class game: waiting, and an ended window is not reported as ended', async () => {
    checkTeacherSubscription.mockResolvedValue(free);
    accessRow = { trial_expires_at: inDays(-10) };
    realRounds = 0;
    const body = await (await GET(req())).json();
    expect(body.access_trial_waiting).toBe(true);
    expect(body.access_trial_ended).toBe(true); // checkout eligibility unchanged: no second trial on top
  });

  it('ran a class game, or the history read failed: not waiting', async () => {
    checkTeacherSubscription.mockResolvedValue(free);
    accessRow = { trial_expires_at: inDays(3) };
    realRounds = 2;
    expect((await (await GET(req())).json()).access_trial_waiting).toBe(false);
    realRounds = null;
    expect((await (await GET(req())).json()).access_trial_waiting).toBe(false);
  });

  it('ran_class_game: true once a real class game ran, false before, null when the read fails', async () => {
    checkTeacherSubscription.mockResolvedValue(free);
    realRounds = 1;
    expect((await (await GET(req())).json()).ran_class_game).toBe(true);
    realRounds = 0;
    expect((await (await GET(req())).json()).ran_class_game).toBe(false);
    realRounds = null;
    expect((await (await GET(req())).json()).ran_class_game).toBeNull();
  });

  it('ran_class_game is read for a free teacher with no access window too', async () => {
    checkTeacherSubscription.mockResolvedValue(free);
    accessRow = null;
    realRounds = 3;
    expect((await (await GET(req())).json()).ran_class_game).toBe(true);
  });
});
