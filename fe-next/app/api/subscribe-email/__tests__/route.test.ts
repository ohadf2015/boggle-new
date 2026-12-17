import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockDeliverable, mockUpsert } = vi.hoisted(() => ({
  mockDeliverable: vi.fn(),
  mockUpsert: vi.fn(async () => ({ error: null })),
}));

vi.mock('@/lib/email/deliverability', () => ({ checkEmailDeliverable: mockDeliverable }));
vi.mock('@/lib/admin/server', () => ({
  getSupabaseAdmin: () => ({ from: () => ({ upsert: mockUpsert }) }),
}));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => null }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

import { POST } from '../route';

function req(body: unknown) {
  return new Request('http://localhost/api/subscribe-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }) as never;
}

describe('POST /api/subscribe-email', () => {
  beforeEach(() => {
    mockDeliverable.mockReset();
    mockUpsert.mockClear();
    delete process.env.MAILCHIMP_API_KEY;
    delete process.env.SENDGRID_API_KEY;
  });

  it('given an address that would bounce, it refuses it and stores nothing (GR row 346134)', async () => {
    mockDeliverable.mockResolvedValue({ ok: false, reason: 'typo_domain' });
    const res = await POST(req({ email: 'kid@gmial.com', source: 'footer_newsletter' }));
    expect(res.status).toBe(400);
    expect(mockDeliverable).toHaveBeenCalledWith('kid@gmial.com', 'lifecycle');
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('given a deliverable address, it stores the subscription', async () => {
    mockDeliverable.mockResolvedValue({ ok: true });
    const res = await POST(req({ email: 'kid@school.org', source: 'footer_newsletter' }));
    expect(res.status).toBe(200);
    expect(mockUpsert).toHaveBeenCalledTimes(1);
  });

  it('given a malformed address, it refuses it before any DNS lookup', async () => {
    const res = await POST(req({ email: 'not-an-email' }));
    expect(res.status).toBe(400);
    expect(mockDeliverable).not.toHaveBeenCalled();
  });
});
