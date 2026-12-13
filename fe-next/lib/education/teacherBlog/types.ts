/**
 * Teachers' blog (/[locale]/education/blog). Posts are typed data, one file per
 * post under ./posts, so a new post is one file and never a new route folder.
 * A post goes live only when its status is 'published'; drafts are never listed,
 * built, put in a sitemap or served in production.
 */

export const TEACHER_BLOG_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type TeacherBlogLocale = (typeof TEACHER_BLOG_LOCALES)[number];

export interface TeacherBlogSection {
  heading: string;
  paragraphs: string[];
  /** Optional bullet or numbered steps shown after the paragraphs. */
  list?: string[];
  ordered?: boolean;
}

export interface TeacherBlogFaq {
  question: string;
  answer: string;
}

export interface TeacherBlogPostCopy {
  /** H1. */
  title: string;
  /** <title>, max ~60 chars. */
  metaTitle: string;
  /** Meta description, 120-160 chars. */
  metaDescription: string;
  /** Card text on the index, one or two sentences. */
  excerpt: string;
  readMinutes: number;
  /** Short badge text, e.g. "Activities". */
  category: string;
  /** Opening paragraph that answers the search question directly. */
  intro: string;
  sections: TeacherBlogSection[];
  faq?: TeacherBlogFaq[];
  /** Closing call to action. href has no locale prefix and stays in /education or /teacher, e.g. '/education/vocabulary-games-classroom'. */
  cta: { label: string; href: string };
}

export interface TeacherBlogPost {
  /** ASCII, same in every locale. */
  slug: string;
  status: 'draft' | 'published';
  /** YYYY-MM-DD. */
  date: string;
  dateModified: string;
  /** Locales this post is written in. A locale without copy is not listed or served there. */
  copy: Partial<Record<TeacherBlogLocale, TeacherBlogPostCopy>>;
}
