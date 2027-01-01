import type { Metadata } from 'next';
import { BlogPostingJsonLd, generateBlogMetadata } from '@/components/seo/BlogJsonLd';
import { getBlogPostDates } from '@/lib/blog/posts';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import WhyAddictivePageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SLUG = 'why-word-games-are-addictive';
const { datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED } = getBlogPostDates(SLUG);

const metaTitles: Record<string, string> = {
  en: 'Why Word Games Are So Addictive: Dopamine, Flow and More',
  he: 'למה משחקי מילים כל כך ממכרים? דופמין, זרימה ועוד',
  sv: 'Varför är ordspel så beroendeframkallande?',
  ja: 'ワードゲームがやめられないのはなぜ？',
  es: '¿Por qué enganchan tanto los juegos de palabras?',
  ru: 'Почему словесные игры так затягивают',
};

const metaDescriptions: Record<string, string> = {
  en: 'Why "just one more round" is so hard to resist: what research says about dopamine, flow and leaderboards, and a famous explanation that did not hold up.',
  he: 'למה קשה לעצור ב"עוד סיבוב אחד": מה המחקר אומר על דופמין, זרימה וטבלאות מובילים, ואיזה הסבר מפורסם לא החזיק.',
  sv: 'Varför "bara en runda till" är så svårt att motstå: vad forskningen säger om dopamin, flow och topplistor, och en berömd förklaring som inte höll.',
  ja: '「あと1ラウンドだけ」がやめられない理由。ドーパミン、フロー、ランキングの研究と、裏付けが取れなかった有名な説明。',
  es: 'Por qué cuesta resistirse a "una ronda más": qué dice la investigación sobre la dopamina, el flujo y las clasificaciones, y una explicación famosa que falló.',
  ru: 'Почему трудно отказаться от «ещё одного раунда»: что исследования говорят о дофамине, потоке и рейтингах и какое известное объяснение не подтвердилось.',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const title = metaTitles[locale] || metaTitles.en;
  const description = metaDescriptions[locale] || metaDescriptions.en;

  return generateBlogMetadata({ slug: SLUG, locale, title, description, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, hasTranslation: locale in metaTitles, ruTranslated: 'ru' in metaTitles });
}

export default async function WhyAddictivePage({ params }: PageProps) {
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
      <WhyAddictivePageClient />
    </>
  );
}
