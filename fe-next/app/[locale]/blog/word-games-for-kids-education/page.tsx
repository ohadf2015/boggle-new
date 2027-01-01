import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { EducationCalloutLink } from '@/components/seo/EducationCalloutLink';
import WordGamesEducationPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'word-games-for-kids-education';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'Free Word Games for Kids: Spelling and Vocabulary in Class',
  he: 'משחקי מילים לילדים בעברית: איות ואוצר מילים',
  sv: 'Gratis ordspel för barn: stavning och ordförråd',
  ja: '子供向け無料ワードゲーム：スペルと語彙',
  es: 'Juegos de palabras gratis para niños: ortografía y vocabulario',
  ru: 'Словесные игры для детей: правописание и словарный запас',
};

const metaDescriptions: Record<string, string> = {
  en: 'How to use word games in class: what research on games and vocabulary supports, where it is thin, and a five-minute round for spelling and vocabulary.',
  he: 'איך להשתמש במשחקי מילים בכיתה: במה תומך המחקר על משחקים ואוצר מילים, איפה הוא דל, וסיבוב של חמש דקות לאיות.',
  sv: 'Så använder du ordspel i klassrummet: vad forskningen ger stöd för, var den är tunn, och en femminutersrunda för stavning och ordförråd.',
  ja: '教室でのワードゲームの使い方。語彙の研究が裏付けること、まだ頼りないこと、そしてスペルと語彙のための5分ラウンド。',
  es: 'Cómo usar juegos de palabras en clase: qué respalda la investigación, dónde se queda corta y una ronda de cinco minutos de ortografía.',
  ru: 'Как использовать словесные игры на уроке: что подтверждают исследования, где данных мало, и пятиминутный раунд на правописание.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles, ruTranslated: 'ru' in metaTitles });
}

export default async function WordGamesEducationPage({ params }: PageProps) {
  const { locale } = await params;
  const content = contentByLocale[locale] || contentByLocale.en;

  const siteUrl = 'https://www.lexiclash.live';
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: `${siteUrl}/${locale}` },
        { name: 'Blog', url: `${siteUrl}/${locale}/blog` },
        { name: content.title, url: `${siteUrl}/${locale}/blog/${SLUG}` },
      ]} />
      <BlogPostingJsonLd
        title={content.title}
        description={metaDescriptions[locale] || metaDescriptions.en}
        slug={SLUG}
        locale={locale}
        datePublished={DATE_PUBLISHED}
        dateModified={DATE_MODIFIED}
      />
      <WordGamesEducationPageClient />
      <EducationCalloutLink locale={locale} />
    </>
  );
}
