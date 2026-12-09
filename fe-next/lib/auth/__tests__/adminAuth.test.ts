import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const h = vi.hoisted(() => ({
  cookieUser: null as { id: string; email: string } | null,
  bearerUser: null as { id: string; email: string } | null,
  profile: null as { is_admin: boolean; username?: string } | null,
  throwOnCreate: false,
}));

const profiles = () => ({
  select: () => ({ eq: () => ({ single: async () => ({ data: h.profile, error: null }) }) }),
});

vi.mock('@/utils/supabase/server', () => ({
  createClient: vi.fn(async () => {
    if (h.throwOnCreate) throw new Error('no cookies');
    return {
      auth: { getUser: async () => ({ data: { user: h.cookieUser }, error: null }) },
      from: profiles,
    };
  }),
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    auth: { getUser: async () => ({ data: { user: h.bearerUser }, error: null }) },
    from: profiles,
  }),
}));

import { verifyAdminAuth, getAdminCookieSession } from '../adminAuth';

const cookieReq = () => new NextRequest('http://t/api/admin/x');
const bearerReq = () => new NextRequest('http://t/api/admin/x', { headers: { authorization: 'Bearer tok' } });

beforeEach(() => {
  h.cookieUser = null;
  h.bearerUser = null;
  h.profile = null;
  h.throwOnCreate = false;
});

describe('verifyAdminAuth', () => {
  it('given no session, then 401 Missing authorization header', async () => {
    const r = await verifyAdminAuth(cookieReq());
    expect(r.success).toBe(false);
    expect(r.response!.status).toBe(401);
    expect(await r.response!.json()).toEqual({ error: 'Missing authorization header' });
  });

  it('given a cookie non-admin, then the same 401 (cookie failures are not split)', async () => {
    h.cookieUser = { id: 'u1', email: 'u@x' };
    h.profile = { is_admin: false };
    const r = await verifyAdminAuth(cookieReq());
    expect(r.response!.status).toBe(401);
    expect(await r.response!.json()).toEqual({ error: 'Missing authorization header' });
  });

  it('given the cookie client throws, then 401', async () => {
    h.throwOnCreate = true;
    const r = await verifyAdminAuth(cookieReq());
    expect(r.response!.status).toBe(401);
  });

  it('given a cookie admin, then success with the user', async () => {
    h.cookieUser = { id: 'a1', email: 'a@x' };
    h.profile = { is_admin: true, username: 'boss' };
    const r = await verifyAdminAuth(cookieReq());
    expect(r).toEqual({ success: true, user: { id: 'a1', email: 'a@x', username: 'boss' } });
  });

  it('given an invalid bearer, then 401 Invalid token without cookie fallback', async () => {
    h.cookieUser = { id: 'a1', email: 'a@x' };
    h.profile = { is_admin: true };
    const r = await verifyAdminAuth(bearerReq());
    expect(r.response!.status).toBe(401);
    expect(await r.response!.json()).toEqual({ error: 'Invalid token' });
  });

  it('given a bearer non-admin, then 403', async () => {
    h.bearerUser = { id: 'u1', email: 'u@x' };
    h.profile = { is_admin: false };
    const r = await verifyAdminAuth(bearerReq());
    expect(r.response!.status).toBe(403);
    expect(await r.response!.json()).toEqual({ error: 'Admin access required' });
  });

  it('given a bearer admin, then success', async () => {
    h.bearerUser = { id: 'a1', email: 'a@x' };
    h.profile = { is_admin: true, username: 'boss' };
    const r = await verifyAdminAuth(bearerReq());
    expect(r.success).toBe(true);
  });
});

describe('getAdminCookieSession', () => {
  it('given no session, then 401', async () => {
    expect(await getAdminCookieSession()).toEqual({ ok: false, status: 401 });
  });

  it('given a non-admin, then 403', async () => {
    h.cookieUser = { id: 'u1', email: 'u@x' };
    h.profile = { is_admin: false };
    expect(await getAdminCookieSession()).toEqual({ ok: false, status: 403 });
  });

  it('given an admin, then ok with the user and the request client', async () => {
    h.cookieUser = { id: 'a1', email: 'a@x' };
    h.profile = { is_admin: true };
    const s = await getAdminCookieSession();
    expect(s.ok && s.user.id).toBe('a1');
    expect(s.ok && typeof s.supabase.from).toBe('function');
  });

  it('given the client throws, then the error propagates', async () => {
    h.throwOnCreate = true;
    await expect(getAdminCookieSession()).rejects.toThrow('no cookies');
  });
});
