import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findTeacherBlogPost, TEACHER_BLOG_POSTS, teacherBlogLocalesFor, teacherBlogShowsDrafts } from '@/lib/education/teacherBlog';
import { BLOG_AUTHOR } from '@/lib/blog/manifest';
import { SITE_URL, teacherBlogAlternates } from '@/lib/education/teacherBlog/seo';
import { TeacherBlogArticle } from '@/components/education/teacherBlog/TeacherBlogArticle';
import { countBlogDiscussion } from '@/lib/education/teacherRoom/publicPosts';

export const revalidate = 3600;
export const dynamicParams = false;

type Params = { params: Promise<{ locale: string; slug: string }> };

/** Only published posts are built; drafts render in dev/preview through findTeacherBlogPost. */
export function generateStaticParams() {
  const showDrafts = teacherBlogShowsDrafts();
  return TEACHER_BLOG_POSTS.filter((p) => showDrafts || p.status === 'published').flatMap((p) =>
    teacherBlogLocalesFor(p).map((locale) => ({ locale, slug: p.slug })),
  );
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = findTeacherBlogPost(slug, locale);
  if (!post) return {};
  const path = `/education/blog/${slug}`;
  return {
    title: { absolute: post.copy.metaTitle },
    description: post.copy.metaDescription,
    alternates: teacherBlogAlternates(path, locale, post.locales),
    robots: post.status === 'published' ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: post.copy.metaTitle,
      description: post.copy.metaDescription,
      url: `${SITE_URL}/${locale}${path}`,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.dateModified,
    },
  };
}

export default async function TeacherBlogPostPage({ params }: Params) {
  const { locale, slug } = await params;
  const post = findTeacherBlogPost(slug, locale);
  if (!post) notFound();
  const url = `${SITE_URL}/${locale}/education/blog/${slug}`;
  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.copy.title,
      description: post.copy.metaDescription,
      inLanguage: locale,
      datePublished: post.date,
      dateModified: post.dateModified,
      author: { '@type': 'Person', name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
      mainEntityOfPage: url,
    },
  ];
  if (post.copy.faq?.length) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.copy.faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    });
  }
  return (
    <>
      {/* Safe: built from static post data, not user input */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TeacherBlogArticle
        locale={locale}
        slug={slug}
        draft={post.status === 'draft'}
        date={post.dateModified}
        copy={post.copy}
        discussionCount={await countBlogDiscussion(slug)}
      />
    </>
  );
}
