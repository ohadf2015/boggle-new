import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const h = vi.hoisted(() => ({ role: 'student', writes: [] as string[], keeperFails: false }));

vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'u1', email: 't@school.edu' }) }));
vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), log: vi.fn() } }));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    auth: {
      admin: {
        getUserById: async () => ({
          data: { user: { email: 't@school.edu', email_confirmed_at: '2026-01-01', is_anonymous: false } },
          error: null,
        }),
      },
    },
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { user_role: h.role, is_admin: false }, error: null }) }) }),
      upsert: async () => {
        if (h.keeperFails) return { error: { message: 'down' } };
        h.writes.push(table);
        return { error: null };
      },
      update: () => ({
        eq: () => ({
          select: async () => {
            h.writes.push(table);
            return { data: [{ id: 'u1' }], error: null };
          },
        }),
      }),
    }),
  }),
}));

import { POST } from '../route';

const press = (userAgent: string) => POST(new NextRequest('http://t/api/account/role', { method: 'POST', headers: { 'user-agent': userAgent } }));
const APP_UA = 'Mozilla/5.0 (Linux; Android 14; wv) LexiClashApp/1';

describe('POST /api/account/role: switching to teacher in the Android app', () => {
  beforeEach(() => {
    h.role = 'student';
    h.writes = [];
    h.keeperFails = false;
  });

  it('starts free in the app and at the card trial on the website', async () => {
    expect((await press(APP_UA)).status).toBe(200);
    expect(h.writes).toEqual(['teacher_free_plan_keepers', 'profiles']);
    h.writes = [];
    expect((await press('Mozilla/5.0 (Linux; Android 14) Chrome/131.0')).status).toBe(200);
    expect(h.writes).toEqual(['profiles']);
  });

  it('gives nothing to an account that is already a teacher', async () => {
    h.role = 'teacher';
    expect((await press(APP_UA)).status).toBe(200);
    expect(h.writes).toEqual([]);
  });

  it('does not switch the account when the free plan could not be saved, so the next tap tries again', async () => {
    h.keeperFails = true;
    expect((await press(APP_UA)).status).toBe(503);
    expect(h.writes).toEqual([]);
  });
});
