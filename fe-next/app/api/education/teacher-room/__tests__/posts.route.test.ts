import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } }));
vi.mock('@/backend/utils/profanityFilter', () => ({ isProfane: (t: string) => /\bbadword\b/i.test(t) }));

const LESSON = '22222222-2222-4222-8222-222222222222';

const db = {
  user: { id: 't1' } as { id: string } | null,
  profile: { user_role: 'teacher', is_admin: false } as Record<string, unknown> | null,
  lesson: { id: LESSON, teacher_id: 't1', name: 'Weather', description: null, words: [{ word: 'rain', definition: 'water' }], is_public: false } as Record<string, unknown> | null,
  inserted: [] as Record<string, unknown>[],
  lessonUpdates: [] as Record<string, unknown>[],
  insertError: null as { message: string; code?: string } | null,
  rows: [] as Record<string, unknown>[],
  filters: [] as Array<[string, string, unknown]>,
  parent: null as Record<string, unknown> | null,
};

const row = (over: Record<string, unknown> = {}) => ({
  id: 'p1', author_id: 't1', author_name: 'Dana', kind: 'tip', language: 'he', grade_band: null,
  title: 'Title here', body: 'Body here', created_at: '2026-12-11T10:00:00Z', lesson_id: null,
  helpful: [{ count: 0 }], comments: [{ count: 0 }], lesson: null, ...over,
});

function chain(result: () => unknown) {
  const q: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'is', 'lt', 'in', 'order']) q[m] = (...a: unknown[]) => (db.filters.push([m, String(a[0]), a[1]]), q);
  q.limit = async () => result();
  q.single = async () => result();
  q.then = (resolve: (v: unknown) => unknown) => resolve(result());
  return q;
}

const supabase = {
  auth: { getUser: async () => ({ data: { user: db.user }, error: null }) },
  from: (table: string) => {
    if (table === 'profiles') return chain(() => ({ data: db.profile, error: null }));
    if (table === 'vocabulary_lessons') {
      const q = chain(() => ({ data: db.lesson, error: null }));
      (q as Record<string, unknown>).update = (v: Record<string, unknown>) => (db.lessonUpdates.push(v), chain(() => ({ error: null })));
      return q;
    }
    if (table === 'teacher_room_helpful' || table === 'teacher_room_saves') return chain(() => ({ data: [{ post_id: 'p1' }], error: null }));
    if (table === 'teacher_room_posts') {
      const q = chain(() => ({ data: db.rows, error: null }));
      (q as Record<string, unknown>).maybeSingle = async () => ({ data: db.parent, error: null });
      (q as Record<string, unknown>).insert = (v: Record<string, unknown>) => {
        db.inserted.push(v);
        return chain(() => (db.insertError ? { data: null, error: db.insertError } : { data: row({ ...v, id: 'new' }), error: null }));
      };
      return q;
    }
    throw new Error(`unexpected table ${table}`);
  },
};
vi.mock('@/utils/supabase/server', () => ({ createRequestClient: async () => ({ supabase, token: 'tok' }) }));

import { GET, POST } from '../posts/route';

const post = (body: unknown) =>
  POST(new Request('http://x/api/education/teacher-room/posts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }));
const good = { kind: 'activity', language: 'he', grade: '3-5', title: 'Word chain warm-up', body: 'Pairs build a chain of words.' };

describe('teacher room posts route', () => {
  beforeEach(() => {
    db.user = { id: 't1' };
    db.profile = { user_role: 'teacher', is_admin: false };
    db.lesson = { id: LESSON, teacher_id: 't1', name: 'Weather', description: null, words: [{ word: 'rain', definition: 'water' }], is_public: false };
    db.inserted = [];
    db.lessonUpdates = [];
    db.insertError = null;
    db.rows = [row()];
    db.filters = [];
    db.parent = null;
  });

  it('refuses signed-out visitors and non-teachers', async () => {
    db.user = null;
    expect((await GET(new Request('http://x/api/education/teacher-room/posts'))).status).toBe(401);
    db.user = { id: 's1' };
    db.profile = { user_role: 'student', is_admin: false };
    expect((await post(good)).status).toBe(403);
    expect(db.inserted).toHaveLength(0);
  });

  it('lists the feed with the viewer’s helpful marks and a language filter', async () => {
    const res = await GET(new Request('http://x/api/education/teacher-room/posts?language=he&kind=bogus'));
    const json = await res.json();
    expect(json.posts[0]).toMatchObject({ id: 'p1', markedHelpful: true, isMine: true });
    expect(db.filters).toContainEqual(['eq', 'language', 'he']);
    expect(db.filters.some(([, col]) => col === 'kind')).toBe(false);
  });

  it('creates a post as the signed-in teacher', async () => {
    const res = await post(good);
    expect(res.status).toBe(201);
    expect(db.inserted[0]).toMatchObject({ author_id: 't1', kind: 'activity', language: 'he', grade_band: '3-5', lesson_id: null });
  });

  it('holds back profanity before anything is written', async () => {
    const res = await post({ ...good, body: 'badword here' });
    expect(res.status).toBe(422);
    expect(db.inserted).toHaveLength(0);
  });

  it('shares an attached private list of your own, and refuses someone else’s', async () => {
    expect((await post({ ...good, lessonId: LESSON })).status).toBe(201);
    expect(db.lessonUpdates[0]).toMatchObject({ is_public: true });

    db.lesson = { ...db.lesson!, teacher_id: 'other' };
    db.inserted = [];
    expect((await post({ ...good, lessonId: LESSON })).status).toBe(404);
    expect(db.inserted).toHaveLength(0);
  });

  it("links a post to a teachers' blog post and offers it for the blog, never featured by the author", async () => {
    expect((await post({ ...good, blogSlug: 'word-games-third-grade', sharePublicly: true, featured_at: '2026-01-01' })).status).toBe(201);
    expect(db.inserted[0]).toMatchObject({ blog_slug: 'word-games-third-grade', share_publicly: true });
    expect(db.inserted[0]).not.toHaveProperty('featured_at');
  });

  it("refuses a blog slug that is not a teachers' blog post", async () => {
    expect((await post({ ...good, blogSlug: 'no-such-post' })).status).toBe(400);
    expect(db.inserted).toHaveLength(0);
  });

  it('builds on a post the teacher can see, and refuses one it cannot', async () => {
    const PARENT = '44444444-4444-4444-8444-444444444444';
    db.parent = { id: PARENT };
    expect((await post({ ...good, buildsOnId: PARENT })).status).toBe(201);
    expect(db.inserted[0]).toMatchObject({ builds_on_id: PARENT });
    db.parent = null;
    db.inserted = [];
    expect((await post({ ...good, buildsOnId: PARENT })).status).toBe(404);
    expect(db.inserted).toHaveLength(0);
  });

  it('filters the feed to saved posts', async () => {
    await GET(new Request('http://x/api/education/teacher-room/posts?saved=1'));
    expect(db.filters).toContainEqual(['in', 'id', ['p1']]);
  });

  it('answers 429 when the daily limit trips', async () => {
    db.insertError = { message: 'teacher_room_rate_limited' };
    expect((await post(good)).status).toBe(429);
  });
});
