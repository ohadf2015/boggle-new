import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn() } }));

const h = vi.hoisted(() => ({ upserts: [] as unknown[], deletes: 0, upsertError: null as { code?: string; message: string } | null }));
const supabase = {
  auth: { getUser: async () => ({ data: { user: { id: 't1' } }, error: null }) },
  from: (table: string) => {
    if (table === 'profiles') {
      const q = { select: () => q, eq: () => q, single: async () => ({ data: { user_role: 'teacher' } }) };
      return q;
    }
    if (table !== 'teacher_room_saves') throw new Error(table);
    const del = { eq: () => del, then: (r: (v: unknown) => unknown) => (h.deletes++, r({ error: null })) };
    return { upsert: async (v: unknown) => (h.upserts.push(v), { error: h.upsertError }), delete: () => del };
  },
};
vi.mock('@/utils/supabase/server', () => ({ createRequestClient: async () => ({ supabase, token: 't' }) }));

import { DELETE, POST } from '../posts/[id]/save/route';

const ID = '55555555-5555-4555-8555-555555555555';
const params = (id = ID) => ({ params: Promise.resolve({ id }) });
const req = () => new Request('http://x');

describe('save route', () => {
  beforeEach(() => {
    h.upserts = [];
    h.deletes = 0;
    h.upsertError = null;
  });

  it('saves a post for the teacher and unsaves it', async () => {
    expect((await POST(req(), params())).status).toBe(200);
    expect(h.upserts[0]).toEqual({ post_id: ID, user_id: 't1' });
    expect((await DELETE(req(), params())).status).toBe(200);
    expect(h.deletes).toBe(1);
  });

  it('answers 404 for a bad id or a post RLS refuses', async () => {
    expect((await POST(req(), params('x'))).status).toBe(404);
    h.upsertError = { code: '42501', message: 'rls' };
    expect((await POST(req(), params())).status).toBe(404);
  });
});
