import { describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/supabase/server', () => ({ createRequestClient: vi.fn() }));

import { EMPTY_VIEW, isRateLimited, toRoomComment, toRoomPost, type PostRow } from '../server';

const row: PostRow = {
  id: 'p1',
  author_id: 'u1',
  author_name: 'Dana',
  kind: 'tip',
  language: 'he',
  grade_band: '3-5',
  title: 'Exit ticket with three words',
  body: 'Each student writes three new words on the way out.',
  created_at: '2026-12-11T10:00:00Z',
  lesson_id: 'l1',
  helpful: [{ count: 4 }],
  comments: [{ count: 2 }],
  lesson: { id: 'l1', name: 'Weather', words: [{}, {}, {}], is_public: true },
};

describe('toRoomPost', () => {
  it('maps counts, ownership and the viewer’s helpful mark', () => {
    const post = toRoomPost({ ...row, builds_on_id: 'p0', blog_slug: 'word-games-third-grade', share_publicly: true, featured_at: '2026-12-11' }, 'u1', {
      helpfulIds: new Set(['p1']),
      savedIds: new Set(['p1']),
      parents: new Map([['p0', 'Original idea']]),
      buildCounts: new Map([['p1', 2]]),
    });
    expect(post).toMatchObject({ isMine: true, helpfulCount: 4, commentCount: 2, markedHelpful: true, saved: true, grade: '3-5', buildCount: 2, featured: true, sharePublicly: true });
    expect(post.buildsOn).toEqual({ id: 'p0', title: 'Original idea' });
    expect(post.blogSlug).toBe('word-games-third-grade');
    expect(post.wordList).toEqual({ id: 'l1', name: 'Weather', wordCount: 3 });
  });

  it('hides a word list that is no longer shared', () => {
    const post = toRoomPost({ ...row, lesson: { ...row.lesson!, is_public: false }, builds_on_id: 'gone' }, 'u2', EMPTY_VIEW);
    expect(post.buildsOn).toBeNull();
    expect(post.featured).toBe(false);
    expect(post.wordList).toBeNull();
    expect(post.isMine).toBe(false);
    expect(post.markedHelpful).toBe(false);
  });

  it('reads missing counts as zero', () => {
    const post = toRoomPost({ ...row, helpful: null, comments: [] }, 'u2');
    expect(post.helpfulCount).toBe(0);
    expect(post.commentCount).toBe(0);
  });
});

describe('toRoomComment', () => {
  it('marks the viewer’s own comment', () => {
    expect(toRoomComment({ id: 'c1', author_id: 'u2', author_name: null, body: 'Love it', created_at: 'x' }, 'u2').isMine).toBe(true);
  });
});

describe('isRateLimited', () => {
  it('spots the flood-guard error', () => {
    expect(isRateLimited({ message: 'teacher_room_rate_limited' })).toBe(true);
    expect(isRateLimited({ message: 'other' })).toBe(false);
    expect(isRateLimited(null)).toBe(false);
  });
});
