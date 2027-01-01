import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { extractFaqFromSections } from '@/utils/seo/parseFaqProse';
import DeathOfTurnBasedWordGamesPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'death-of-turn-based-word-games';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'Turn-Based Word Games Are Dying — What Replaced Them (2026)',
  he: 'משחקי מילים בתורות מול זמן אמת: מה עדיף עם חברים?',
  sv: 'Ordspel i realtid eller turbaserat: vad passar er?',
  ja: 'ターン制とリアルタイム、友達と遊ぶワードゲームはどっち？',
  es: 'Juegos de palabras por turnos o en tiempo real con amigos',
};

const metaDescriptions: Record<string, string> = {
  en: 'Turn-based word games taught a generation that playing with friends means waiting. Why async play is fading and what real-time word games replaced it with.',
  he: 'במשחקי מילים מבוססי תורות לשחק עם חברים זה בעיקר לחכות. מה משתנה בזמן אמת, ומתי משחק בתורות עדיין שווה.',
  sv: 'Turbaserade ordspel innebär mycket väntan. Vad som ändras när alla spelar samtidigt, och när turbaserat fortfarande är bäst.',
  ja: 'ターン制のワードゲームは待ち時間が長くなりがち。全員が同時に遊ぶと何が変わるのか、ターン制が向いている場面も紹介します。',
  es: 'En los juegos de palabras por turnos se espera mucho. Qué cambia cuando todos juegan a la vez, y cuándo siguen valiendo la pena los turnos.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles });
}

export default async function DeathOfTurnBasedWordGamesPage({ params }: PageProps) {
  const { locale } = await params;
  const content = contentByLocale[locale] || contentByLocale.en;

  const siteUrl = 'https://www.lexiclash.live';
  const faqItems = extractFaqFromSections(content.sections);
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
        faqItems={faqItems}
        keywords="turn based word games, words with friends alternative, real-time word games, async word games dying, play word games with friends online, multiplayer word game browser"
        articleSection="Opinion"
      />
      <DeathOfTurnBasedWordGamesPageClient />
    </>
  );
}
