import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn() } }));

const h = vi.hoisted(() => ({
  filters: [] as Array<[string, string, unknown]>,
  rows: [] as Record<string, unknown>[],
  count: 0,
  client: true,
}));
function chain() {
  const q: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'is', 'not', 'order']) q[m] = (...a: unknown[]) => (h.filters.push([m, String(a[0]), a[1]]), q);
  q.limit = async () => ({ data: h.rows, error: null });
  q.maybeSingle = async () => ({ data: h.rows[0] ?? null, error: null });
  q.then = (r: (v: unknown) => unknown) => r({ count: h.count, error: null });
  return q;
}
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => (h.client ? { from: () => chain() } : null) }));

import { countBlogDiscussion, getFeaturedRoomPost, listFeaturedRoomPosts } from '../publicPosts';

const row = { id: 'p1', author_name: 'Dana', kind: 'tip', language: 'he', grade_band: '3-5', title: 'Exit ticket', body: 'Three words', featured_at: '2026-12-11T10:00:00Z', blog_slug: null };

describe('public teacher posts', () => {
  beforeEach(() => {
    h.filters = [];
    h.rows = [row];
    h.count = 0;
    h.client = true;
  });

  it('lists only posts the author offered, an admin featured and nobody hid, in the page language', async () => {
    const posts = await listFeaturedRoomPosts('he');
    expect(posts[0]).toMatchObject({ id: 'p1', authorName: 'Dana', title: 'Exit ticket', grade: '3-5' });
    expect(h.filters).toContainEqual(['eq', 'share_publicly', true]);
    expect(h.filters).toContainEqual(['is', 'hidden_at', null]);
    expect(h.filters).toContainEqual(['not', 'featured_at', 'is']);
    expect(h.filters).toContainEqual(['eq', 'language', 'he']);
  });

  it('finds one featured post by id, and nothing for a bad id', async () => {
    expect((await getFeaturedRoomPost('11111111-1111-4111-8111-111111111111'))?.title).toBe('Exit ticket');
    expect(await getFeaturedRoomPost('nope')).toBeNull();
  });

  it('counts room posts discussing a blog post', async () => {
    h.count = 4;
    expect(await countBlogDiscussion('word-games-third-grade')).toBe(4);
    expect(h.filters).toContainEqual(['eq', 'blog_slug', 'word-games-third-grade']);
  });

  it('degrades to empty without a service client', async () => {
    h.client = false;
    expect(await listFeaturedRoomPosts('he')).toEqual([]);
    expect(await countBlogDiscussion('x')).toBe(0);
  });
});
