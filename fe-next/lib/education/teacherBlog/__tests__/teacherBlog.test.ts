import { describe, expect, it } from 'vitest';
import type { TeacherBlogPost } from '../types';
import { TEACHER_BLOG_POSTS } from '../posts';
import { findTeacherBlogPost, listTeacherBlogPosts, teacherBlogLocalesFor } from '../index';

const copy = (title: string) => ({
  title,
  metaTitle: title,
  metaDescription: `${title} description that is long enough`,
  excerpt: 'x',
  readMinutes: 3,
  category: 'c',
  intro: 'i',
  sections: [{ heading: 'h', paragraphs: ['p'] }],
  cta: { label: 'go', href: '/teacher' },
});

const posts: TeacherBlogPost[] = [
  { slug: 'old', status: 'published', date: '2026-01-01', dateModified: '2026-01-01', copy: { en: copy('Old'), he: copy('ישן') } },
  { slug: 'new', status: 'published', date: '2026-03-01', dateModified: '2026-03-01', copy: { en: copy('New') } },
  { slug: 'draft', status: 'draft', date: '2026-04-01', dateModified: '2026-04-01', copy: { en: copy('Draft'), he: copy('טיוטה') } },
];

describe('teacher blog', () => {
  it('lists only published posts written in the locale, newest first', () => {
    expect(listTeacherBlogPosts('en', { posts }).map((p) => p.slug)).toEqual(['new', 'old']);
    expect(listTeacherBlogPosts('he', { posts }).map((p) => p.slug)).toEqual(['old']);
    expect(listTeacherBlogPosts('ja', { posts })).toEqual([]);
  });

  it('shows drafts only when asked to (preview builds)', () => {
    expect(listTeacherBlogPosts('he', { posts, includeDrafts: true }).map((p) => p.slug)).toEqual(['draft', 'old']);
    expect(findTeacherBlogPost('draft', 'en', { posts })).toBeNull();
    expect(findTeacherBlogPost('draft', 'en', { posts, includeDrafts: true })?.copy.title).toBe('Draft');
  });

  it('finds a post only in a locale it is written in', () => {
    expect(findTeacherBlogPost('new', 'en', { posts })?.copy.title).toBe('New');
    expect(findTeacherBlogPost('new', 'he', { posts })).toBeNull();
    expect(findTeacherBlogPost('missing', 'en', { posts })).toBeNull();
  });

  it('gives the locales a post exists in for hreflang', () => {
    expect(teacherBlogLocalesFor(posts[0])).toEqual(['en', 'he']);
  });

  it('keeps every real post well formed', () => {
    const slugs = new Set<string>();
    for (const post of TEACHER_BLOG_POSTS) {
      expect(post.slug).toMatch(/^[a-z0-9-]+$/);
      expect(slugs.has(post.slug)).toBe(false);
      slugs.add(post.slug);
      for (const c of Object.values(post.copy)) {
        expect(c!.metaTitle.length).toBeLessThanOrEqual(60);
        expect(c!.metaDescription.length).toBeGreaterThanOrEqual(100);
        expect(c!.metaDescription.length).toBeLessThanOrEqual(165);
        expect(c!.cta.href).toMatch(/^\/(education\/[a-z0-9-/]+|teacher(\/[a-z0-9-/]*)?)$/);
        expect(c!.sections.length).toBeGreaterThan(2);
      }
    }
  });
});
