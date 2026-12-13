import { TEACHER_BLOG_POSTS } from './posts';
import { TEACHER_BLOG_LOCALES, type TeacherBlogLocale, type TeacherBlogPost, type TeacherBlogPostCopy } from './types';

export * from './types';
export { TEACHER_BLOG_POSTS };

export interface TeacherBlogQuery {
  posts?: readonly TeacherBlogPost[];
  /** Defaults to teacherBlogShowsDrafts(). */
  includeDrafts?: boolean;
}

export interface LocalizedTeacherBlogPost {
  slug: string;
  status: TeacherBlogPost['status'];
  date: string;
  dateModified: string;
  copy: TeacherBlogPostCopy;
  locales: TeacherBlogLocale[];
}

/** Drafts show only in `next dev`, or on a review deploy that sets TEACHER_BLOG_PREVIEW=1. Never in production or tests. */
export function teacherBlogShowsDrafts(): boolean {
  return process.env.NODE_ENV === 'development' || process.env.TEACHER_BLOG_PREVIEW === '1';
}

export function teacherBlogLocalesFor(post: TeacherBlogPost): TeacherBlogLocale[] {
  return TEACHER_BLOG_LOCALES.filter((l) => post.copy[l]);
}

function localize(post: TeacherBlogPost, locale: string): LocalizedTeacherBlogPost | null {
  const copy = post.copy[locale as TeacherBlogLocale];
  if (!copy) return null;
  return { slug: post.slug, status: post.status, date: post.date, dateModified: post.dateModified, copy, locales: teacherBlogLocalesFor(post) };
}

function visible(post: TeacherBlogPost, includeDrafts: boolean): boolean {
  return post.status === 'published' || includeDrafts;
}

export function listTeacherBlogPosts(locale: string, query: TeacherBlogQuery = {}): LocalizedTeacherBlogPost[] {
  const { posts = TEACHER_BLOG_POSTS, includeDrafts = teacherBlogShowsDrafts() } = query;
  return posts
    .filter((p) => visible(p, includeDrafts))
    .map((p) => localize(p, locale))
    .filter((p): p is LocalizedTeacherBlogPost => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function findTeacherBlogPost(slug: string, locale: string, query: TeacherBlogQuery = {}): LocalizedTeacherBlogPost | null {
  const { posts = TEACHER_BLOG_POSTS, includeDrafts = teacherBlogShowsDrafts() } = query;
  const post = posts.find((p) => p.slug === slug);
  if (!post || !visible(post, includeDrafts)) return null;
  return localize(post, locale);
}

/** Published posts and their locales, for the sitemap. Never drafts. */
export function publishedTeacherBlogEntries(): { slug: string; locales: TeacherBlogLocale[]; dateModified: string }[] {
  return TEACHER_BLOG_POSTS.filter((p) => p.status === 'published').map((p) => ({
    slug: p.slug,
    locales: teacherBlogLocalesFor(p),
    dateModified: p.dateModified,
  }));
}
