import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import SciencePageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'science-behind-word-games';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'Word Games & Brain Health: What the Science Says',
  he: 'המדע מאחורי משחקי מילים ובריאות המוח',
  sv: 'Vetenskapen bakom ordspel och hjärnhälsa',
  ja: 'ワードゲームと脳の健康：科学でわかっていること',
  es: 'La ciencia de los juegos de palabras y la salud cerebral',
  ru: 'Наука о словесных играх и здоровье мозга',
};

const metaDescriptions: Record<string, string> = {
  en: 'What brain research says about language, memory and word puzzles like Boggle and Wordle: what has been tested, what has not, and links to the studies.',
  he: 'מה חקר המוח אומר על שפה, זיכרון ומשחקים כמו בוגל ווורדל: מה נבדק, מה עוד לא, וקישורים למחקרים.',
  sv: 'Vad hjärnforskningen säger om språk, minne och ordpussel: vad som har testats, vad som inte har det, och länkar till studierna.',
  ja: '言語、記憶、ボグルやWordleのようなパズルについて脳の研究が示すこと。調べられたこと、まだのこと、研究へのリンク付き。',
  es: 'Qué dice la investigación sobre el lenguaje, la memoria y los juegos de palabras: qué se ha probado, qué no, y enlaces a los estudios.',
  ru: 'Что исследования мозга говорят о языке, памяти и словесных головоломках: что проверяли, чего ещё нет, и ссылки на работы.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles, ruTranslated: 'ru' in metaTitles });
}

export default async function SciencePage({ params }: PageProps) {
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
            title: 'Leisure Activities and the Risk of Dementia in the Elderly',
            url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa022252',
            publisher: 'New England Journal of Medicine (Verghese et al., 2003)',
          },
          {
            title: 'An online investigation of the relationship between the frequency of word puzzle use and cognitive function in a large sample of older adults',
            url: 'https://doi.org/10.1002/gps.5033',
            publisher: 'International Journal of Geriatric Psychiatry (Brooker et al., 2019)',
          },
          {
            title: 'Bilingualism as a protection against the onset of symptoms of dementia',
            url: 'https://doi.org/10.1016/j.neuropsychologia.2006.10.009',
            publisher: 'Neuropsychologia (Bialystok, Craik & Freedman, 2007)',
          },
          {
            title: 'Lumosity to Pay $2 Million to Settle FTC Deceptive Advertising Charges for Its "Brain Training" Program',
            url: 'https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program',
            publisher: 'U.S. Federal Trade Commission (2016)',
          },
        ]}
      />
      <SciencePageClient />
    </>
  );
}
