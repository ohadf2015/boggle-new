import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const getAuthedUser = vi.fn();
const checkTeacherSubscription = vi.fn();
const cancelAtPeriodEnd = vi.fn();
const selectSingle = vi.fn();
const updateEq = vi.fn();

vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: (...a: unknown[]) => getAuthedUser(...a) }));
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: (...a: unknown[]) => checkTeacherSubscription(...a) }));
vi.mock('@/lib/polar', () => ({ getPolarClient: () => ({ cancelAtPeriodEnd }) }));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ single: selectSingle }) }),
      update: (row: unknown) => ({ eq: (...a: unknown[]) => updateEq(row, ...a) }),
    }),
  }),
}));
vi.mock('@/lib/education/proFunnelServer', async (orig) => ({ ...(await orig<object>()), captureProFunnelServerEvent: vi.fn() }));
vi.mock('@/utils/logger', () => ({ default: { warn: vi.fn(), error: vi.fn(), log: vi.fn() } }));

import { POST } from '../route';

const ENDS = '2026-12-31T09:00:00Z';
const req = (ua = 'Mozilla/5.0') => new NextRequest('https://www.lexiclash.live/api/subscription/cancel', { method: 'POST', headers: { 'user-agent': ua } });
const trial = { has_pro: true, status: 'trialing', source: 'polar', cancel_at_period_end: false, current_period_end: ENDS };

describe('POST /api/subscription/cancel: one tap stops the charge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAuthedUser.mockResolvedValue({ id: 'u1' });
    checkTeacherSubscription.mockResolvedValue(trial);
    selectSingle.mockResolvedValue({ data: { lemon_squeezy_subscription_id: 'sub_1' }, error: null });
    cancelAtPeriodEnd.mockResolvedValue(undefined);
    updateEq.mockResolvedValue({ error: null });
  });

  it('cancels at Polar, marks our row and says when the trial ends', async () => {
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, ends_at: ENDS });
    expect(cancelAtPeriodEnd).toHaveBeenCalledWith('sub_1');
    expect(updateEq).toHaveBeenCalledWith({ cancel_at_period_end: true }, 'user_id', 'u1');
  });

  it('works inside the Android app too: the email link may open there', async () => {
    expect((await POST(req('Mozilla/5.0 (Linux; Android 14; wv) LexiClashApp/1'))).status).toBe(200);
  });

  it('is calm about a second tap', async () => {
    checkTeacherSubscription.mockResolvedValue({ ...trial, cancel_at_period_end: true });
    expect(await (await POST(req())).json()).toEqual({ ok: true, already: true, ends_at: ENDS });
    expect(cancelAtPeriodEnd).not.toHaveBeenCalled();
  });

  it('never says cancelled when Polar did not take it', async () => {
    cancelAtPeriodEnd.mockRejectedValue(new Error('polar down'));
    expect((await POST(req())).status).toBe(502);
    expect(updateEq).not.toHaveBeenCalled();
  });

  it('is an error, not "nothing to cancel", when the plan could not be read', async () => {
    checkTeacherSubscription.mockResolvedValue({ ...trial, has_pro: false, lookup_failed: true });
    expect((await POST(req())).status).toBe(503);
    checkTeacherSubscription.mockResolvedValue(trial);
    selectSingle.mockResolvedValue({ data: null, error: { message: 'down' } });
    expect((await POST(req())).status).toBe(503);
  });

  it('refuses signed-out requests and plans nobody is charged for', async () => {
    checkTeacherSubscription.mockResolvedValue({ ...trial, source: 'admin_grant' });
    expect((await POST(req())).status).toBe(409);
    getAuthedUser.mockResolvedValue(null);
    expect((await POST(req())).status).toBe(401);
    expect(cancelAtPeriodEnd).not.toHaveBeenCalled();
  });
});
