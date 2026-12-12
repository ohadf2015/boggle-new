import type { Metadata } from 'next';
import { listTeacherBlogPosts } from '@/lib/education/teacherBlog';
import CommunityPageClient from './PageClient';

export const dynamic = 'force-dynamic';

// Signed-in teachers only, so never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function TeacherCommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // Teachers' blog titles in this language (server side, so post bodies stay out of the client bundle),
  // for the "discussing this post" view linked from each blog post.
  const blogTitles = Object.fromEntries(listTeacherBlogPosts(locale).map((p) => [p.slug, p.copy.title]));
  return <CommunityPageClient blogTitles={blogTitles} />;
}
