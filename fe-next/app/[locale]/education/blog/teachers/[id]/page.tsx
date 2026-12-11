import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFeaturedRoomPost } from '@/lib/education/teacherRoom/publicPosts';
import { SITE_URL } from '@/lib/education/teacherBlog/seo';
import { TeacherWrittenArticle } from '@/components/education/teacherBlog/TeacherWrittenArticle';

// A post written by a teacher in the Teachers' room, offered by its author and featured by an admin.
export const revalidate = 3600;

type Params = { params: Promise<{ locale: string; id: string }> };

function describe(body: string): string {
  const flat = body.replace(/\s+/g, ' ').trim();
  return flat.length <= 155 ? flat : `${flat.slice(0, 152).trimEnd()}…`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, id } = await params;
  const post = await getFeaturedRoomPost(id);
  if (!post) return { robots: { index: false, follow: false } };
  const path = `/${post.language}/education/blog/teachers/${post.id}`;
  return {
    title: { absolute: `${post.title} | LexiClash` },
    description: describe(post.body),
    // Written in one language: canonical points at that locale's URL whatever locale it was opened under.
    alternates: { canonical: `${SITE_URL}${path}` },
    robots: locale === post.language ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: post.title, description: describe(post.body), url: `${SITE_URL}${path}`, type: 'article', publishedTime: post.featuredAt },
  };
}

export default async function TeacherWrittenPostPage({ params }: Params) {
  const { locale, id } = await params;
  const post = await getFeaturedRoomPost(id);
  if (!post) notFound();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    inLanguage: post.language,
    datePublished: post.featuredAt,
    author: { '@type': 'Person', name: post.authorName ?? 'A teacher' },
    mainEntityOfPage: `${SITE_URL}/${post.language}/education/blog/teachers/${post.id}`,
  };
  return (
    <>
      {/* JSON.stringify escapes quotes; "<" is escaped so teacher-written text cannot close the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <TeacherWrittenArticle locale={locale} post={post} />
    </>
  );
}
