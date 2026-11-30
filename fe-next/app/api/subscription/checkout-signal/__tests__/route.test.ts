import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const getAuthedUser = vi.fn();
const logSubscriptionEvent = vi.fn(async () => true);
const captureProFunnelServerEvent = vi.fn();
const isNativeAppUserAgent = vi.fn(() => false);
const isQaEmail = vi.fn(() => false);
let eventRows: Array<{ event_type: string; created_at: string; payload?: unknown }> = [];
let eventError: unknown = null;

vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: (...a: unknown[]) => getAuthedUser(...a) }));
vi.mock('@/lib/subscriptions', () => ({ logSubscriptionEvent: (...a: unknown[]) => logSubscriptionEvent(...a) }));
vi.mock('@/lib/education/proFunnelServer', () => ({
  captureProFunnelServerEvent: (...a: unknown[]) => captureProFunnelServerEvent(...a),
}));
vi.mock('@/lib/native/nativeHandoff', () => ({
  isNativeAppUserAgent: (...a: unknown[]) => isNativeAppUserAgent(...a),
}));
vi.mock('@/backend/utils/educationRoundTelemetry', () => ({
  isQaEmail: (...a: unknown[]) => isQaEmail(...a),
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => Promise.resolve({ data: eventRows, error: eventError }),
      }),
    }),
  }),
}));
vi.mock('@/utils/logger', () => ({ default: { warn: vi.fn(), error: vi.fn() } }));

import { POST } from '../route';

function post(body: unknown) {
  return POST(
    new NextRequest('https://www.lexiclash.live/api/subscription/checkout-signal', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}

describe('POST /api/subscription/checkout-signal', () => {
  beforeEach(() => {
    getAuthedUser.mockReset();
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@school.edu' });
    logSubscriptionEvent.mockClear();
    captureProFunnelServerEvent.mockClear();
    isNativeAppUserAgent.mockReturnValue(false);
    isQaEmail.mockReturnValue(false);
    eventError = null;
    eventRows = [
      {
        event_type: 'checkout_started',
        created_at: new Date(Date.now() - 10_000).toISOString(),
        payload: { mode: 'trial', locale: 'en' },
      },
    ];
  });

  it('writes pending_checkout_clicked without a trial:true marker', async () => {
    const res = await post({ event: 'pending_checkout_clicked', mode: 'trial', placement: 'dashboard_pending_checkout' });
    expect(res.status).toBe(200);
    expect(logSubscriptionEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'u1',
        eventType: 'pending_checkout_clicked',
        payload: expect.objectContaining({ mode: 'trial', placement: 'dashboard_pending_checkout' }),
      }),
    );
    const payload = logSubscriptionEvent.mock.calls[0][0].payload as Record<string, unknown>;
    expect(payload).not.toHaveProperty('trial');
    expect(captureProFunnelServerEvent).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'pending_checkout_clicked', distinctId: 'u1' }),
    );
  });

  it('records checkout_returned_unpaid only inside the 30-minute window', async () => {
    const fresh = await post({ event: 'checkout_returned_unpaid', checkout_success: false, placement: 'dashboard_pending_checkout' });
    expect(fresh.status).toBe(200);
    expect(await fresh.json()).toMatchObject({ recorded: true });
    expect(logSubscriptionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'checkout_returned_unpaid', payload: expect.objectContaining({ mode: 'trial' }) }),
    );
    expect(logSubscriptionEvent.mock.calls[0][0].payload).not.toHaveProperty('trial');

    logSubscriptionEvent.mockClear();
    eventRows = [
      {
        event_type: 'checkout_started',
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        payload: { mode: 'trial' },
      },
    ];
    const stale = await post({ event: 'checkout_returned_unpaid', checkout_success: false });
    expect(await stale.json()).toMatchObject({ recorded: false });
    expect(logSubscriptionEvent).not.toHaveBeenCalled();
  });

  it('stores checkout_abandon_reason and refuses an unknown chip', async () => {
    const bad = await post({ event: 'checkout_abandon_reason', reason: 'too_expensive' });
    expect(bad.status).toBe(400);

    const ok = await post({ event: 'checkout_abandon_reason', reason: 'school_pays', placement: 'dashboard_pending_checkout' });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ recorded: true, reason: 'school_pays' });
    expect(logSubscriptionEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'checkout_abandon_reason',
        payload: expect.objectContaining({ reason: 'school_pays', mode: 'trial' }),
      }),
    );
    expect(logSubscriptionEvent.mock.calls[0][0].payload).not.toHaveProperty('trial');
  });

  it('rejects a signed-out caller', async () => {
    getAuthedUser.mockResolvedValue(null);
    const res = await post({ event: 'pending_checkout_clicked', mode: 'trial' });
    expect(res.status).toBe(401);
    expect(logSubscriptionEvent).not.toHaveBeenCalled();
  });

  it('rejects a non-object body and a failed abandon write', async () => {
    const bad = await POST(
      new NextRequest('https://www.lexiclash.live/api/subscription/checkout-signal', {
        method: 'POST',
        body: 'null',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    expect(bad.status).toBe(400);

    logSubscriptionEvent.mockResolvedValueOnce(false);
    const failed = await post({ event: 'checkout_abandon_reason', reason: 'price' });
    expect(failed.status).toBe(503);
  });
});
