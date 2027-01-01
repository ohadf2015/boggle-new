import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { EsScrabbleCrossLink } from '@/components/seo/EsScrabbleCrossLink';
import NetflixWordGameRisePageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'netflix-word-game-2026-rise';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'Netflix Added a Word Game in 2026: Why I Think It Did',
  he: 'נטפליקס הוסיפה משחק מילים ב-2026: למה, לדעתי',
  sv: 'Netflix fick ett ordspel 2026: så tror jag att de tänkte',
  ja: 'Netflixが2026年にワードゲームを追加。その理由を考える',
  es: 'Juego de Palabras Netflix 2026 — Qué Es y Dónde Jugar Gratis',
};

const metaDescriptions: Record<string, string> = {
  en: 'Netflix added a daily version of Scattergories to its puzzle collection in 2026. A word game maker on why that might be, and what makes short word games work.',
  he: 'נטפליקס הוסיפה ב-2026 גרסה יומית של Scattergories לאוסף החידות שלה. מפתח משחקי מילים על הסיבות האפשריות ועל מה שעובד במשחק מילים קצר.',
  sv: 'Netflix lade 2026 till en daglig version av Scattergories i sin pusselsamling. En ordspelsutvecklare om varför, och om vad som får korta ordspel att fungera.',
  ja: 'Netflixは2026年、パズル集に日替わりのScattergoriesを加えた。ワードゲームの作り手が、その理由と短いワードゲームの面白さを考える。',
  es: 'Descubre el juego de palabras Netflix 2026: qué es, cómo funciona y dónde jugar gratis sin descargas. Análisis del boom de word games en streaming.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({
    slug: SLUG,
    locale,
    title,
    description,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
    hasTranslation: locale in metaTitles,
  });
}

export default async function NetflixWordGameRisePage({ params }: PageProps) {
  const { locale } = await params;
  const content = contentByLocale[locale] || contentByLocale.en;

  const wordCount = content.sections.reduce(
    (sum, s) => sum + (s.title?.split(/\s+/).length ?? 0) + s.content.split(/\s+/).length,
    0,
  );

  const siteUrl = 'https://www.lexiclash.live';

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: `${siteUrl}/${locale}` },
          { name: 'Blog', url: `${siteUrl}/${locale}/blog` },
          { name: content.title, url: `${siteUrl}/${locale}/blog/${SLUG}` },
        ]}
      />
      <BlogPostingJsonLd
        title={content.title}
        description={metaDescriptions[locale] || metaDescriptions.en}
        slug={SLUG}
        locale={locale}
        datePublished={DATE_PUBLISHED}
        dateModified={DATE_MODIFIED}
        wordCount={wordCount}
        keywords="netflix word game, juego de palabras netflix, netflix wordle, daily word game 2026, streaming word game, netflix games word puzzle, word game trends 2026"
        articleSection="Trends"
      />
      <NetflixWordGameRisePageClient />
      <EsScrabbleCrossLink locale={locale} anchorVariant="blog" />
    </>
  );
}
