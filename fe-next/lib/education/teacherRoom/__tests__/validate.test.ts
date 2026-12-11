import { describe, expect, it, vi } from 'vitest';

vi.mock('@/backend/utils/profanityFilter', () => ({ isProfane: (text: string) => /\bbadword\b/i.test(text) }));

import { countLinks, validateRoomComment, validateRoomPost } from '../validate';

const good = { kind: 'activity', language: 'he', grade: '3-5', title: 'Word chain warm-up', body: 'Pairs build a chain of words, last letter starts the next.' };

describe('validateRoomPost', () => {
  it('accepts a normal post and trims it', () => {
    const r = validateRoomPost({ ...good, title: '  Word chain warm-up  ' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.title).toBe('Word chain warm-up');
  });

  it('rejects unknown kinds, languages and grades', () => {
    expect(validateRoomPost({ ...good, kind: 'ad' }).ok).toBe(false);
    expect(validateRoomPost({ ...good, language: 'fr' }).ok).toBe(false);
    expect(validateRoomPost({ ...good, grade: '13' }).ok).toBe(false);
  });

  it('allows no grade and no word list', () => {
    const r = validateRoomPost({ ...good, grade: null, lessonId: null });
    expect(r.ok).toBe(true);
  });

  it('rejects a title or body that is too short or too long', () => {
    expect(validateRoomPost({ ...good, title: 'ab' })).toEqual({ ok: false, error: 'INVALID_BODY', field: 'title' });
    expect(validateRoomPost({ ...good, body: 'x'.repeat(4001) })).toEqual({ ok: false, error: 'INVALID_BODY', field: 'body' });
  });

  it('holds back profanity and link-heavy spam as moderation', () => {
    expect(validateRoomPost({ ...good, body: 'what a badword idea' })).toEqual({ ok: false, error: 'MODERATION', field: 'body' });
    expect(validateRoomPost({ ...good, body: 'see https://a.co and https://b.co and www.c.co' })).toEqual({ ok: false, error: 'MODERATION', field: 'body' });
    expect(validateRoomPost({ ...good, body: 'see https://a.co for the sheet' }).ok).toBe(true);
  });

  it('takes the two-way fields: builds on a post, discusses a blog post, offered for the blog', () => {
    const r = validateRoomPost({ ...good, buildsOnId: '11111111-1111-4111-8111-111111111111', blogSlug: 'word-games-third-grade', sharePublicly: true });
    expect(r.ok && r.value).toMatchObject({ buildsOnId: '11111111-1111-4111-8111-111111111111', blogSlug: 'word-games-third-grade', sharePublicly: true });
    const plain = validateRoomPost(good);
    expect(plain.ok && plain.value).toMatchObject({ buildsOnId: null, blogSlug: null, sharePublicly: false });
  });

  it('rejects a malformed blog slug or builds-on id', () => {
    expect(validateRoomPost({ ...good, blogSlug: '../x' }).ok).toBe(false);
    expect(validateRoomPost({ ...good, buildsOnId: 'nope' }).ok).toBe(false);
  });

  it('rejects a word list id that is not a uuid', () => {
    expect(validateRoomPost({ ...good, lessonId: 'abc' }).ok).toBe(false);
  });
});

describe('validateRoomComment', () => {
  it('accepts short replies and rejects empty, long or profane ones', () => {
    expect(validateRoomComment({ body: 'Thanks!' }).ok).toBe(true);
    expect(validateRoomComment({ body: '   ' }).ok).toBe(false);
    expect(validateRoomComment({ body: 'x'.repeat(1001) }).ok).toBe(false);
    expect(validateRoomComment({ body: 'badword' })).toEqual({ ok: false, error: 'MODERATION', field: 'body' });
  });
});

describe('countLinks', () => {
  it('counts http and www links', () => {
    expect(countLinks('a https://x.y b http://z.w www.q.r')).toBe(3);
    expect(countLinks('no links here')).toBe(0);
  });
});
