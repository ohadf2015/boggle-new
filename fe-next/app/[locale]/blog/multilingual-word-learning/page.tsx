import { blogPostPage } from '@/components/seo/blogPostPage';
import MultilingualPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'multilingual-word-learning';

const metaTitles: Record<string, string> = {
  en: 'Learn Languages Through Word Games - Free Multilingual Tips',
  he: 'לימוד שפות דרך משחקי מילים - טיפים חינם',
  sv: 'Lär Dig Språk Genom Ordspel - Gratis Flerspråkiga Tips',
  ja: 'ワードゲームで言語を学ぶ - 無料多言語学習ガイド',
  es: 'Aprende Idiomas con Juegos de Palabras Gratis',
  ru: 'Учи языки через словесные игры — советы для многоязычных игроков',
};

const metaDescriptions: Record<string, string> = {
  en: 'Discover how free multilingual word games accelerate vocabulary acquisition. Research-backed strategies for learning Hebrew, English, Swedish, Japanese, Spanish, and Russian.',
  he: 'גלו כיצד משחקי מילים רב-לשוניים מאיצים רכישת אוצר מילים. אסטרטגיות מבוססות מחקר ללימוד עברית, אנגלית, שוודית ויפנית.',
  sv: 'Upptäck hur flerspråkiga ordspel påskyndar ordinlärning. Forskningsbaserade strategier för svenska, engelska, hebreiska och japanska.',
  ja: '多言語ワードゲームが語彙習得をどう加速するか発見。ヘブライ語、英語、スウェーデン語、日本語の学習戦略を紹介。',
  es: 'Descubre cómo los juegos de palabras multilingües aceleran el aprendizaje de vocabulario. Estrategias basadas en investigación.',
  ru: 'Как словесные игры ускоряют изучение языков. Стратегии на основе исследований для английского, русского, иврита, шведского и японского.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: MultilingualPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
