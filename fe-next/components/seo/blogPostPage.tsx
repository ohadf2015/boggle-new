import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';

interface BlogPostPageConfig {
  slug: string;
  metaTitles: Record<string, string>;
  metaDescriptions: Record<string, string>;
  contentByLocale: Record<string, { title: string }>;
  PageClient: ComponentType;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SITE_URL = 'https://www.lexiclash.live';

/** Metadata and structured data for a standard translated blog post. */
export function blogPostPage({ slug, metaTitles, metaDescriptions, contentByLocale, PageClient }: BlogPostPageConfig) {
  const { datePublished, dateModified } = getBlogPostDates(slug);
  const descriptionFor = (locale: string) => metaDescriptions[locale] || metaDescriptions.en;

  async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    return generateBlogMetadata({
      slug,
      locale,
      title: metaTitles[locale] || metaTitles.en,
      description: descriptionFor(locale),
      datePublished,
      dateModified,
      hasTranslation: locale in metaTitles,
      ruTranslated: 'ru' in metaTitles,
    });
  }

  async function Page({ params }: PageProps) {
    const { locale } = await params;
    const content = contentByLocale[locale] || contentByLocale.en;
    return (
      <>
        <BreadcrumbJsonLd items={[
          { name: 'Home', url: `${SITE_URL}/${locale}` },
          { name: 'Blog', url: `${SITE_URL}/${locale}/blog` },
          { name: content.title, url: `${SITE_URL}/${locale}/blog/${slug}` },
        ]} />
        <BlogPostingJsonLd
          title={content.title}
          description={descriptionFor(locale)}
          slug={slug}
          locale={locale}
          datePublished={datePublished}
          dateModified={dateModified}
        />
        <PageClient />
      </>
    );
  }

  return { generateMetadata, Page };
}
