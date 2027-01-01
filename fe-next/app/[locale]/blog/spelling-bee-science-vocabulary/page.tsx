import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import SpellingBeeSciencePageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'spelling-bee-science-vocabulary';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'Why Spelling Bees Work: The Memory Science Behind Elite Vocabulary',
  he: 'למה חידוני איות עובדים: מדע הזיכרון מאחורי אוצר מילים ברמה עילית',
  sv: 'Varför stavningstävlingar fungerar: Minnesforskning om ordförråd på elitnivå',
  ja: 'スペリングビーはなぜ効果的か：エリート語彙力の背後にある記憶科学',
  es: 'Por Qué Funcionan los Concursos de Ortografía: La Ciencia del Vocabulario de Élite',
};

const metaDescriptions: Record<string, string> = {
  en: 'What spelling bees can teach about memory: how spelling, sound and meaning connect, why testing yourself helps, and study ideas for students and teachers.',
  he: 'מה חידוני איות מלמדים על הזיכרון: איך איות, צליל ומשמעות מתחברים, למה כדאי לבחון את עצמנו, ורעיונות לתלמידים ולמורים.',
  sv: 'Vad stavningstävlingar lär oss om minnet: hur stavning, ljud och betydelse hänger ihop, varför det hjälper att testa sig själv, och idéer för elever och lärare.',
  ja: 'スペリングビーから学ぶ記憶のしくみ。綴り、音、意味のつながり、自分をテストする効果、生徒と先生のための学習アイデア。',
  es: 'Qué enseñan los concursos de ortografía sobre la memoria: cómo se unen letras, sonido y significado, por qué ayuda ponerse a prueba, e ideas para clase.',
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

export default async function SpellingBeeSciencePage({ params }: PageProps) {
  const { locale } = await params;
  const content = contentByLocale[locale] || contentByLocale.en;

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
        citations={[
          {
            title: 'Orthographic Mapping in the Acquisition of Sight Word Reading, Spelling Memory, and Vocabulary Learning',
            url: 'https://doi.org/10.1080/10888438.2013.819356',
            publisher: 'Scientific Studies of Reading (Ehri, 2014)',
          },
          {
            title: 'Deliberate Practice Spells Success: Why Grittier Competitors Triumph at the National Spelling Bee',
            url: 'https://doi.org/10.1177/1948550610385872',
            publisher: 'Social Psychological and Personality Science (Duckworth et al., 2010)',
          },
          {
            title: 'Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention',
            url: 'https://doi.org/10.1111/j.1467-9280.2006.01693.x',
            publisher: 'Psychological Science (Roediger & Karpicke, 2006)',
          },
          {
            title: 'The Critical Importance of Retrieval for Learning',
            url: 'https://doi.org/10.1126/science.1152408',
            publisher: 'Science (Karpicke & Roediger, 2008)',
          },
          {
            title: 'Unsuccessful retrieval attempts enhance subsequent learning',
            url: 'https://doi.org/10.1037/a0015729',
            publisher: 'Journal of Experimental Psychology: Learning, Memory, and Cognition (Kornell, Hays & Bjork, 2009)',
          },
          {
            title: 'The Effects of Morphological Instruction on Literacy Skills: A Systematic Review of the Literature',
            url: 'https://doi.org/10.3102/0034654309359353',
            publisher: 'Review of Educational Research (Bowers, Kirby & Deacon, 2010)',
          },
          {
            title: 'A 12-year-old from Florida has won this year\'s Scripps National Spelling Bee',
            url: 'https://www.npr.org/2024/05/31/g-s1-2050/scripps-national-spelling-bee-winner',
            publisher: 'NPR',
          },
        ]}
      />
      <SpellingBeeSciencePageClient />
    </>
  );
}
