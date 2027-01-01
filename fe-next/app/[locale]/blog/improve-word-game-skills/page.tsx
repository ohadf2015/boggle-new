import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import ImproveSkillsPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'improve-word-game-skills';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'How to Find Words in Word Hunt & Boggle: Tips',
  he: 'איך למצוא יותר מילים: טיפים לבוגל ומשחקי מילים',
  sv: 'Hur man hittar fler ord: tips för Boggle och ordspel',
  ja: 'ワードハントとボグルで単語を見つけるコツ',
  es: 'Cómo encontrar más palabras en Boggle y Word Hunt',
  ru: 'Как находить больше слов в словесных играх: советы',
};

const metaDescriptions: Record<string, string> = {
  en: 'How to find more words in Word Hunt and Boggle: letter clusters, common endings, short drills and reading backward, with the research behind each idea.',
  he: 'איך למצוא יותר מילים בבוגל ובמשחקי מילים: צירופי אותיות, סיומות נפוצות, תרגילים קצרים וקריאה לאחור, והמחקר שמאחוריהם.',
  sv: 'Hitta fler ord i Boggle och andra ordspel: bokstavskombinationer, vanliga ändelser, korta övningar och att läsa baklänges.',
  ja: 'もっと単語を見つけるための練習法。文字のかたまり、よくある語尾、短いドリル、逆から読むコツと、その背景にある研究。',
  es: 'Cómo encontrar más palabras: grupos de letras, terminaciones comunes, ejercicios cortos y leer al revés, con la investigación detrás de cada idea.',
  ru: 'Как находить больше слов: сочетания букв, частые окончания, короткие упражнения и чтение задом наперёд, с исследованиями по каждой идее.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles, ruTranslated: 'ru' in metaTitles });
}

export default async function ImproveSkillsPage({ params }: PageProps) {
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
        citations={[
          {
            title: 'This is your brain on Scrabble: Neural correlates of visual word recognition in competitive Scrabble players as measured during task and resting-state',
            url: 'https://doi.org/10.1016/j.cortex.2015.03.015',
            publisher: 'Cortex (Protzner et al., 2016)',
          },
          {
            title: 'Deliberate Practice and Acquisition of Expert Performance: A General Overview',
            url: 'https://doi.org/10.1111/j.1553-2712.2008.00227.x',
            publisher: 'Academic Emergency Medicine (Ericsson, 2008)',
          },
        ]}
      />
      <ImproveSkillsPageClient />
    </>
  );
}
