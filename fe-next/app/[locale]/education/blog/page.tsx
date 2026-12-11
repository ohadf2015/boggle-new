import type { Metadata } from 'next';
import { listTeacherBlogPosts, TEACHER_BLOG_LOCALES } from '@/lib/education/teacherBlog';
import { SITE_URL, TEACHER_BLOG_INDEX_META, isTeacherBlogLocale, teacherBlogAlternates } from '@/lib/education/teacherBlog/seo';
import { TeacherBlogIndex } from '@/components/education/teacherBlog/TeacherBlogIndex';
import { listFeaturedRoomPosts } from '@/lib/education/teacherRoom/publicPosts';

// Hourly, so a post an admin features from the Teachers' room shows up the same hour.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const meta = TEACHER_BLOG_INDEX_META[isTeacherBlogLocale(locale) ? locale : 'en'];
  // An index with no published post in this language is a thin page: keep it out of search until it has one.
  const hasPosts = listTeacherBlogPosts(locale, { includeDrafts: false }).length > 0 || (await listFeaturedRoomPosts(locale, 1)).length > 0;
  const withPosts = TEACHER_BLOG_LOCALES.filter((l) => listTeacherBlogPosts(l, { includeDrafts: false }).length > 0);
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: teacherBlogAlternates('/education/blog', locale, withPosts.length > 0 ? withPosts : [isTeacherBlogLocale(locale) ? locale : 'en']),
    robots: hasPosts ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: meta.title, description: meta.description, url: `${SITE_URL}/${locale}/education/blog`, type: 'website' },
  };
}

export default async function TeacherBlogIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const posts = listTeacherBlogPosts(locale);
  const teacherPosts = await listFeaturedRoomPosts(locale, 12);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: TEACHER_BLOG_INDEX_META[isTeacherBlogLocale(locale) ? locale : 'en'].title,
    url: `${SITE_URL}/${locale}/education/blog`,
    inLanguage: locale,
    blogPost: posts
      .filter((p) => p.status === 'published')
      .map((p) => ({ '@type': 'BlogPosting', headline: p.copy.title, url: `${SITE_URL}/${locale}/education/blog/${p.slug}`, datePublished: p.date })),
  };
  return (
    <>
      {/* Safe: built from static post data, not user input */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TeacherBlogIndex
        locale={locale}
        teacherPosts={teacherPosts.map((p) => ({ id: p.id, title: p.title, excerpt: p.body.slice(0, 220), authorName: p.authorName, kind: p.kind }))}
        posts={posts.map((p) => ({ slug: p.slug, title: p.copy.title, excerpt: p.copy.excerpt, category: p.copy.category, readMinutes: p.copy.readMinutes, date: p.date, draft: p.status === 'draft' }))}
      />
    </>
  );
}
