import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import { defaultOgImages, defaultOgImageUrl } from '@/lib/seo/defaultOgImage';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { withBodyLocales } from '@/lib/seo/bodyLocales';

interface GuideContent {
  title: string;
  subtitle: string;
  sections: { title?: string; content: string }[];
  faq: { question: string; answer: string }[];
}

interface StrategyGuideConfig {
  slug: string;
  datePublished: string;
  metaTitles: Record<string, string>;
  metaDescriptions: Record<string, string>;
  contentByLocale: Record<string, GuideContent>;
  PageClient: ComponentType;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SITE_URL = 'https://www.lexiclash.live';

/** Metadata and HowTo / FAQ structured data for a mode strategy guide. */
export function strategyGuidePage({
  slug: SLUG,
  datePublished: DATE_PUBLISHED,
  metaTitles,
  metaDescriptions,
  contentByLocale,
  PageClient,
}: StrategyGuideConfig) {
  async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const title = metaTitles[locale] || metaTitles.en;
    const description = metaDescriptions[locale] || metaDescriptions.en;

    return withBodyLocales({
      title,
      description,
      openGraph: {
        images: defaultOgImages(locale),
        type: 'article',
        title,
        description,
        url: `${SITE_URL}/${locale}/guides/${SLUG}`,
        siteName: 'LexiClash',
        publishedTime: DATE_PUBLISHED,
      },
      twitter: { images: [defaultOgImageUrl(locale)], card: 'summary_large_image', title, description },
      alternates: {
        canonical: `${SITE_URL}/${locale}/guides/${SLUG}`,
        languages: {
          'x-default': `${SITE_URL}/en/guides/${SLUG}`,
          he: `${SITE_URL}/he/guides/${SLUG}`,
          en: `${SITE_URL}/en/guides/${SLUG}`,
          sv: `${SITE_URL}/sv/guides/${SLUG}`,
          ja: `${SITE_URL}/ja/guides/${SLUG}`,
          es: `${SITE_URL}/es/guides/${SLUG}`,
          ru: `${SITE_URL}/ru/guides/${SLUG}`,
          'en-IL': `${SITE_URL}/en/guides/${SLUG}`,
          'he-IL': `${SITE_URL}/he/guides/${SLUG}`,
          'en-US': `${SITE_URL}/en/guides/${SLUG}`,
          'es-US': `${SITE_URL}/es/guides/${SLUG}`,
          'en-GB': `${SITE_URL}/en/guides/${SLUG}`,
          'en-SE': `${SITE_URL}/en/guides/${SLUG}`,
          'sv-SE': `${SITE_URL}/sv/guides/${SLUG}`,
          'en-JP': `${SITE_URL}/en/guides/${SLUG}`,
          'ja-JP': `${SITE_URL}/ja/guides/${SLUG}`,
          'en-ES': `${SITE_URL}/en/guides/${SLUG}`,
          'es-ES': `${SITE_URL}/es/guides/${SLUG}`,
          'en-MX': `${SITE_URL}/en/guides/${SLUG}`,
          'es-MX': `${SITE_URL}/es/guides/${SLUG}`,
          'en-AU': `${SITE_URL}/en/guides/${SLUG}`,
          'es-AR': `${SITE_URL}/es/guides/${SLUG}`,
          'es-CO': `${SITE_URL}/es/guides/${SLUG}`,
          'ru-RU': `${SITE_URL}/ru/guides/${SLUG}`,
        },
      },
      robots: { index: true, follow: true },
    }, `/guides/${SLUG}`, locale);
  }

  async function Page({ params }: PageProps) {
    const { locale } = await params;
    const content = contentByLocale[locale] || contentByLocale.en;

    const howToSchema = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: content.title,
      description: content.subtitle,
      url: `${SITE_URL}/${locale}/guides/${SLUG}`,
      datePublished: DATE_PUBLISHED,
      inLanguage: locale,
      step: content.sections.map((s, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: s.title || `Step ${i + 1}`,
        text: s.content.substring(0, 200),
      })),
    };

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: content.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    };

    return (
      <>
        {/* JSON-LD is built from the static constants in each guide's content.ts */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
        <BreadcrumbJsonLd items={[
          { name: 'Home', url: `${SITE_URL}/${locale}` },
          { name: 'Guides', url: `${SITE_URL}/${locale}/guides` },
          { name: content.title, url: `${SITE_URL}/${locale}/guides/${SLUG}` },
        ]} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        <PageClient />
      </>
    );
  }

  return { generateMetadata, Page };
}
