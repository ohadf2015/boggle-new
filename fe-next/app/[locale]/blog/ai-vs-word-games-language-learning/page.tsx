import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { EducationCalloutLink } from '@/components/seo/EducationCalloutLink';
import AiVsWordGamesPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'ai-vs-word-games-language-learning';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'AI Language Apps vs Word Games: What Each One Teaches',
  he: 'אפליקציות שפה מול משחקי מילים: מה כל אחד מלמד',
  sv: 'AI-språkappar eller ordspel: vad lär du dig av dem?',
  ja: 'AI語学アプリと単語ゲーム：それぞれ何が身につく？',
  es: 'Apps de idiomas con IA o juegos de palabras: qué enseña cada uno',
};

const metaDescriptions: Record<string, string> = {
  en: 'Language apps and word games train different skills. What the research supports, where it runs out, and how to use Duolingo-style apps and games together.',
  he: 'אפליקציות שפה ומשחקי מילים מאמנים דברים שונים. מה המחקר תומך בו, איפה הוא נגמר, ואיך משלבים בין השניים.',
  sv: 'Språkappar och ordspel tränar olika saker. Vad forskningen har stöd för, vad vi inte vet och hur du kombinerar dem.',
  ja: '語学アプリと単語ゲームでは鍛えられる力が違います。研究で分かっていること、分からないこと、二つの組み合わせ方。',
  es: 'Las apps de idiomas y los juegos de palabras entrenan cosas distintas. Qué respalda la investigación, hasta dónde llega y cómo combinarlos.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles });
}

export default async function AiVsWordGamesPage({ params }: PageProps) {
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
            title: 'Distributed practice in verbal recall tasks: A review and quantitative synthesis',
            url: 'https://doi.org/10.1037/0033-2909.132.3.354',
            publisher: 'Psychological Bulletin (Cepeda et al., 2006)',
          },
          {
            title: 'The Critical Importance of Retrieval for Learning',
            url: 'https://doi.org/10.1126/science.1152408',
            publisher: 'Science (Karpicke & Roediger, 2008)',
          },
          {
            title: 'How Large a Vocabulary is Needed For Reading and Listening?',
            url: 'https://doi.org/10.3138/cmlr.63.1.59',
            publisher: 'Canadian Modern Language Review (Nation, 2006)',
          },
          {
            title: 'A scoping review of research on digital game-based language learning',
            url: 'https://doi.org/10.1016/j.compedu.2018.07.001',
            publisher: 'Computers & Education (Hung et al., 2018)',
          },
          {
            title: 'The effectiveness of Duolingo in developing receptive and productive language knowledge and proficiency',
            url: 'https://doi.org/10.64152/10125/73595',
            publisher: 'Language Learning & Technology (Smith, Jiang & Peters, 2024)',
          },
        ]}
      />
      <AiVsWordGamesPageClient />
      <EducationCalloutLink locale={locale} />
    </>
  );
}
