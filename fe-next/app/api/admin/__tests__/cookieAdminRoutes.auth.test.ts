import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const h = vi.hoisted(() => ({
  user: null as { id: string } | null,
  authError: null as { message: string } | null,
  profile: null as { is_admin: boolean } | null,
  profileError: null as { message: string } | null,
}));

const chain = (): any =>
  new Proxy(() => {}, {
    get: (_t, prop) =>
      prop === 'then'
        ? (resolve: (v: unknown) => void) => resolve({ data: null, error: null, count: 0 })
        : () => chain(),
    apply: () => chain(),
  });

vi.mock('@/utils/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: async () => ({ data: { user: h.user }, error: h.authError }) },
    from: (table: string) =>
      table === 'profiles'
        ? { select: () => ({ eq: () => ({ single: async () => ({ data: h.profile, error: h.profileError }) }) }) }
        : chain(),
  })),
}));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => null }));
vi.mock('@/lib/email/send', () => ({ sendEmail: vi.fn(async () => ({ ok: true })) }));
vi.mock('@/lib/email', async (orig) => ({ ...(await orig<object>()), isEmailServiceConfigured: () => true }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { GET as giftBadges } from '../gift/badges/route';
import { GET as schoolLeads } from '../school-leads/route';
import { GET as schoolLeadsExport } from '../school-leads/export/route';
import { POST as sendBulkEmail } from '../send-bulk-email/route';
import { POST as approve } from '../teacher-access/[id]/approve/route';
import { POST as decline } from '../teacher-access/[id]/decline/route';
import { POST as resend } from '../teacher-access/[id]/resend/route';
import { GET as teacherAccessExport } from '../teacher-access/export/route';
import { GET as teacherAccessList } from '../teacher-access/route';

const url = 'http://t/api/admin/x';
const params = { params: Promise.resolve({ id: 'req-1' }) };

type Expected = { status: number; json?: unknown; text?: string };
const routes: Array<{
  name: string;
  call: () => Promise<Response>;
  unauth: Expected;
  forbidden: Expected;
}> = [
  {
    name: 'gift/badges',
    call: () => giftBadges(),
    unauth: { status: 401, json: { error: 'Unauthorized' } },
    forbidden: { status: 403, json: { error: 'Forbidden - Admin access required' } },
  },
  {
    name: 'school-leads',
    call: () => schoolLeads(new Request(url)),
    unauth: { status: 401, json: { ok: false } },
    forbidden: { status: 403, json: { ok: false } },
  },
  {
    name: 'school-leads/export',
    call: () => schoolLeadsExport(new Request(url)),
    unauth: { status: 401, text: 'Unauthorized' },
    forbidden: { status: 403, text: 'Forbidden' },
  },
  {
    name: 'send-bulk-email',
    call: () => sendBulkEmail(new NextRequest(url, { method: 'POST', body: '{}' })),
    unauth: { status: 401, json: { error: 'Unauthorized' } },
    forbidden: { status: 403, json: { error: 'Admin access required' } },
  },
  {
    name: 'teacher-access/[id]/approve',
    call: () => approve(new Request(url, { method: 'POST' }), params),
    unauth: { status: 401, json: { ok: false } },
    forbidden: { status: 403, json: { ok: false } },
  },
  {
    name: 'teacher-access/[id]/decline',
    call: () => decline(new Request(url, { method: 'POST' }), params),
    unauth: { status: 401, json: { ok: false } },
    forbidden: { status: 403, json: { ok: false } },
  },
  {
    name: 'teacher-access/[id]/resend',
    call: () => resend(new Request(url, { method: 'POST' }), params),
    unauth: { status: 401, json: { ok: false } },
    forbidden: { status: 403, json: { ok: false } },
  },
  {
    name: 'teacher-access/export',
    call: () => teacherAccessExport(new Request(url)),
    unauth: { status: 401, text: 'Unauthorized' },
    forbidden: { status: 403, text: 'Forbidden' },
  },
  {
    name: 'teacher-access',
    call: () => teacherAccessList(new Request(url)),
    unauth: { status: 401, json: { ok: false } },
    forbidden: { status: 403, json: { ok: false } },
  },
];

async function expectResponse(res: Response, e: Expected) {
  expect(res.status).toBe(e.status);
  if (e.json !== undefined) expect(await res.json()).toEqual(e.json);
  if (e.text !== undefined) expect(await res.text()).toBe(e.text);
}

describe.each(routes)('cookie admin gate: $name', (r) => {
  beforeEach(() => {
    h.user = null;
    h.authError = null;
    h.profile = null;
    h.profileError = null;
  });

  it('given no session, when called, then it answers unauthorized', async () => {
    await expectResponse(await r.call(), r.unauth);
  });

  it('given a getUser error, when called, then it answers unauthorized', async () => {
    h.authError = { message: 'expired' };
    await expectResponse(await r.call(), r.unauth);
  });

  it('given a signed-in non-admin, when called, then it answers forbidden', async () => {
    h.user = { id: 'u1' };
    h.profile = { is_admin: false };
    await expectResponse(await r.call(), r.forbidden);
  });

  it('given the profile read fails, when called, then it answers forbidden', async () => {
    h.user = { id: 'u1' };
    h.profileError = { message: 'boom' };
    await expectResponse(await r.call(), r.forbidden);
  });

  it('given an admin, when called, then it gets past the gate', async () => {
    h.user = { id: 'admin-1' };
    h.profile = { is_admin: true };
    const res = await r.call();
    expect([401, 403]).not.toContain(res.status);
  });
});
