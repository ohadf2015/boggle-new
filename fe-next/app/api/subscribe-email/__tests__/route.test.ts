import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockDeliverable, mockUpsert, mockCapture } = vi.hoisted(() => ({
  mockCapture: vi.fn(),
  mockDeliverable: vi.fn(),
  mockUpsert: vi.fn(async () => ({ error: null })),
}));

vi.mock('@/lib/email/deliverability', () => ({ checkEmailDeliverable: mockDeliverable }));
vi.mock('@/lib/admin/server', () => ({
  getSupabaseAdmin: () => ({ from: () => ({ upsert: mockUpsert }) }),
}));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: mockCapture }) }));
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
    mockCapture.mockClear();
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

  it('sends PostHog a random id and no address, and makes no person', async () => {
    mockDeliverable.mockResolvedValue({ ok: true });
    await POST(req({ email: 'kid@school.org', source: 'footer_newsletter' }));
    await POST(req({ email: 'kid@school.org', source: 'footer_newsletter' }));
    const [[first], [second]] = mockCapture.mock.calls;
    expect(first.distinctId).toMatch(/^anonymous-[\da-f-]{36}$/);
    expect(second.distinctId).not.toBe(first.distinctId);
    expect(first.properties).toMatchObject({ source: 'footer_newsletter', $process_person_profile: false });
    expect(JSON.stringify(mockCapture.mock.calls)).not.toMatch(/kid|school\.org/);
  });

  it('given a malformed address, it refuses it before any DNS lookup', async () => {
    const res = await POST(req({ email: 'not-an-email' }));
    expect(res.status).toBe(400);
    expect(mockDeliverable).not.toHaveBeenCalled();
  });
});
