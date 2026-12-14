/** A new class hands its row to the automatic class-link email (classLinkAutoSend), with the count read before the insert. */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: () => {} }) }));
vi.mock('@/utils/supabase/server', () => ({ createClient: vi.fn() }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => null }));
vi.mock('@/lib/education/eduTestAccount', () => ({ isAnyTestAccount: async () => false }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: vi.fn(async () => ({ id: 'teacher-1', email: 'teacher@example.com' })) }));
vi.mock('@/lib/subscriptions', () => ({
  canCreateClass: vi.fn(async () => ({ allowed: true, currentCount: 0, limit: 2 })),
  checkTeacherSubscription: vi.fn(async () => ({ has_pro: false, status: 'active' })),
}));
const autoSendClassLink = vi.fn(async () => {});
vi.mock('@/lib/education/classLinkAutoSend', () => ({ autoSendClassLink: (...a: unknown[]) => autoSendClassLink(...(a as [])) }));

import { POST } from '../route';
import { createClient } from '@/utils/supabase/server';

const req = (body: unknown) => new Request('http://t/api/education/classroom/create', { method: 'POST', body: JSON.stringify(body) }) as never;

function mockClient(count: number, insertError: { message: string } | null = null) {
  const row = { id: 'c-1', name: 'Cedar', join_code: 'QX7K2M', language: 'en' };
  const insert = vi.fn(() => ({ select: () => ({ single: async () => ({ data: insertError ? null : row, error: insertError }) }) }));
  const select = vi.fn(() => ({ eq: vi.fn(async () => ({ count, error: null })) }));
  (createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({ from: vi.fn(() => ({ insert, select })) });
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('POST /api/education/classroom/create — automatic class-link email', () => {
  beforeEach(() => vi.clearAllMocks());

  it('Given a teacher\'s first class, When it is made, Then the class link is queued for email with the page language', async () => {
    mockClient(0);
    const res = await POST(req({ name: 'Cedar', language: 'en', uiLocale: 'he' }));
    await flush();
    expect(res.status).toBe(201);
    expect(autoSendClassLink).toHaveBeenCalledTimes(1);
    expect(autoSendClassLink.mock.calls[0]).toEqual([expect.objectContaining({
      user: { id: 'teacher-1', email: 'teacher@example.com' },
      room: { id: 'c-1', name: 'Cedar', join_code: 'QX7K2M', language: 'en' },
      classesBefore: 0,
      locale: 'he',
      isTestAccount: false,
    })]);
  });

  it('Given the insert fails, When asked, Then no email is queued', async () => {
    mockClient(0, { message: 'boom' });
    expect((await POST(req({ name: 'Cedar', language: 'en' }))).status).toBe(500);
    await flush();
    expect(autoSendClassLink).not.toHaveBeenCalled();
  });

  it('Given the email step fails, When a class is made, Then creation still answers 201', async () => {
    mockClient(1);
    autoSendClassLink.mockRejectedValueOnce(new Error('down'));
    expect((await POST(req({ name: 'Cedar', language: 'en' }))).status).toBe(201);
    await flush();
  });
});
