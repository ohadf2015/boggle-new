import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ authOk: true, updates: [] as Array<[string, Record<string, unknown>]>, deletes: [] as string[], offered: true }));
vi.mock('@/lib/auth/adminAuth', () => ({
  verifyAdminAuth: async () => (h.authOk ? { success: true } : { success: false, response: new Response('no', { status: 401 }) }),
}));

function q(result: unknown) {
  const chain: Record<string, unknown> = {};
  for (const m of ['select', 'order', 'not', 'in', 'eq', 'is']) chain[m] = () => chain;
  chain.limit = async () => result;
  chain.then = (resolve: (v: unknown) => unknown) => resolve(result);
  return chain;
}
const supabase = {
  rpc: async () => ({ data: { posts: 3, post_authors: 2, comments: 5, helpful: 7, active_teachers: 4, hidden: 1, reported_open: 1 }, error: null }),
  from: (table: string) => ({
    ...q(
      table === 'teacher_room_reports'
        ? { data: [{ item_kind: 'post', item_id: 'p1', reason: 'spam' }], error: null }
        : table === 'teacher_room_posts'
          ? { data: [{ id: 'p1', title: 'T', body: 'B', author_name: 'A', hidden_at: null }], error: null }
          : { data: [], error: null },
    ),
    update: (v: Record<string, unknown>) => (h.updates.push([table, v]), q({ data: h.offered ? [{ id: 'x' }] : [], error: null })),
    delete: () => (h.deletes.push(table), q({ error: null })),
  }),
};
vi.mock('@/lib/admin/server', () => ({ getSupabaseAdmin: () => supabase }));

import { GET, POST } from '../route';

const ID = '33333333-3333-4333-8333-333333333333';
const req = (body?: unknown) => new Request('http://x/api/admin/teacher-room', body ? { method: 'POST', body: JSON.stringify(body) } : {}) as never;

describe('admin teacher room route: featuring', () => {
  beforeEach(() => {
    h.authOk = true;
    h.updates = [];
    h.offered = true;
  });

  it('features a post its author offered for the blog, and can take it off', async () => {
    expect((await POST(req({ kind: 'post', id: ID, feature: true }))).status).toBe(200);
    expect(h.updates[0][1]).toHaveProperty('featured_at');
    expect(h.updates[0][1].featured_at).not.toBeNull();
    await POST(req({ kind: 'post', id: ID, feature: false }));
    expect(h.updates[1][1]).toEqual({ featured_at: null });
  });

  it('refuses to feature a post the author did not offer, or a comment', async () => {
    h.offered = false;
    expect((await POST(req({ kind: 'post', id: ID, feature: true }))).status).toBe(409);
    expect((await POST(req({ kind: 'comment', id: ID, feature: true }))).status).toBe(400);
  });
});

describe('admin teacher room route', () => {
  beforeEach(() => {
    h.authOk = true;
    h.updates = [];
    h.deletes = [];
    h.offered = true;
  });

  it('refuses non-admins', async () => {
    h.authOk = false;
    expect((await GET(req())).status).toBe(401);
  });

  it('returns usage numbers and the reported items with their reasons', async () => {
    const json = await (await GET(req())).json();
    expect(json.stats.posts).toBe(3);
    expect(json.queue).toContainEqual(expect.objectContaining({ kind: 'post', id: 'p1', reasons: ['spam'], hidden: false, offered: true }));
  });

  it('hides an item, and restoring clears its reports', async () => {
    expect((await POST(req({ kind: 'post', id: ID, hide: true }))).status).toBe(200);
    expect(h.updates[0]).toEqual(['teacher_room_posts', expect.objectContaining({ hidden_reason: 'admin' })]);
    expect(h.deletes).toHaveLength(0);
    await POST(req({ kind: 'comment', id: ID, hide: false }));
    expect(h.updates[1]).toEqual(['teacher_room_comments', { hidden_at: null, hidden_reason: null }]);
    expect(h.deletes).toEqual(['teacher_room_reports']);
  });
});
