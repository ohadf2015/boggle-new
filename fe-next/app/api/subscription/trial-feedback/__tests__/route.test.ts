import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const h = vi.hoisted(() => ({ user: null as null | { id: string; email: string }, count: 0, stored: true }));
const logSubscriptionEvent = vi.hoisted(() => vi.fn());
const notifyAdmins = vi.hoisted(() => vi.fn());

vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => h.user }));
vi.mock('@/lib/subscriptions', () => ({
  checkTeacherSubscription: async () => ({ status: 'trialing', cancel_at_period_end: true }),
  logSubscriptionEvent: (...a: unknown[]) => { logSubscriptionEvent(...a); return h.stored; },
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => {
    const chain: Record<string, unknown> = { gte: async () => ({ count: h.count }) };
    chain.select = chain.eq = () => chain;
    return { from: () => chain };
  },
}));
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: (...a: unknown[]) => notifyAdmins(...a) }));
vi.mock('@/utils/logger', () => ({ default: { warn: vi.fn(), error: vi.fn(), log: vi.fn() } }));

import { POST } from '../route';

const post = (body: unknown) =>
  POST(new NextRequest('https://www.lexiclash.live/api/subscription/trial-feedback', { method: 'POST', body: JSON.stringify(body) }));

describe('POST /api/subscription/trial-feedback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.user = { id: 'u1', email: 'ada@school.edu' };
    h.count = 0;
    h.stored = true;
  });

  it('keeps the words and tells the admins', async () => {
    expect((await post({ text: '  No Welsh lists  ' })).status).toBe(200);
    expect(logSubscriptionEvent).toHaveBeenCalledWith(expect.objectContaining({
      userId: 'u1', eventType: 'teacher_trial_feedback', payload: { text: 'No Welsh lists', status: 'trialing', cancelled: true },
    }));
    expect(notifyAdmins).toHaveBeenCalledTimes(1);
  });

  it('refuses empty, huge and signed-out posts, and a sixth one in a day', async () => {
    expect((await post({ text: ' ' })).status).toBe(400);
    expect((await post({ text: 'x'.repeat(1001) })).status).toBe(400);
    h.count = 5;
    expect((await post({ text: 'again' })).status).toBe(429);
    h.user = null;
    expect((await post({ text: 'hello' })).status).toBe(401);
    expect(logSubscriptionEvent).not.toHaveBeenCalled();
  });

  it('does not say thanks when nothing was kept', async () => {
    h.stored = false;
    expect((await post({ text: 'hello' })).status).toBe(503);
    expect(notifyAdmins).not.toHaveBeenCalled();
  });
});
