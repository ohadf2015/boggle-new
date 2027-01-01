import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import BoggleAlternativesPageClient from './PageClient';
import { contentByLocale } from './content';
import { faqByLocale } from './faq';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'best-boggle-alternatives-2026';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: '6 Free Games Like Boggle — No Signup, Live | LexiClash',
  he: '6 חלופות חינמיות לבוגל ב-2026: השוואה',
  sv: '6 gratis alternativ till Boggle 2026: en jämförelse',
  ja: 'Boggleに似た無料ゲーム6選（2026年）を比較',
  es: '6 juegos gratis como Boggle en 2026: comparativa',
};

const metaDescriptions: Record<string, string> = {
  en: '6 free games like Boggle, no signup needed for ours: LexiClash has live multiplayer in 6 languages. How each one plays, what it costs and who it suits.',
  he: 'השוואה של 6 משחקים כמו בוגל: איך משחקים, כמה עולה ולמי מתאים. LexiClash הוא המשחק שלנו, וגם הוא ברשימה.',
  sv: 'Vi jämför 6 spel som liknar Boggle: hur de spelas, vad de kostar och vem de passar. LexiClash är vårt eget spel och finns med.',
  ja: 'Boggleに似た6つのゲームを比較。遊び方、料金、向いている人。LexiClashは私たちのゲームで、リストに入っています。',
  es: 'Comparamos 6 juegos como Boggle: cómo se juegan, cuánto cuestan y a quién le van bien. LexiClash es nuestro y también está en la lista.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles });
}

export default async function BoggleAlternativesPage({ params }: PageProps) {
  const { locale } = await params;
  const content = contentByLocale[locale] || contentByLocale.en;
  const faqs = faqByLocale[locale] || faqByLocale.en;

  const wordCount = content.sections.reduce(
    (sum, s) => sum + (s.title?.split(/\s+/).length ?? 0) + s.content.split(/\s+/).length,
    0,
  );

  // Safe: all content from static faq.ts constants, not user input
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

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
        wordCount={wordCount}
        keywords="boggle alternatives, best boggle alternatives 2026, games like boggle, free boggle alternatives, boggle replacement, online boggle alternatives, multiplayer word games"
        articleSection="Listicle"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <BoggleAlternativesPageClient />
    </>
  );
}
