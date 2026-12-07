import { blogPostPage } from '@/components/seo/blogPostPage';
import VocabularyPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'vocabulary-building-strategies';

const metaTitles: Record<string, string> = {
  en: 'I Learned 500 New Words in 30 Days - Vocabulary Building Strategies',
  he: 'למדתי 500 מילים חדשות ב-30 יום - אסטרטגיות בניית אוצר מילים',
  sv: 'Jag larde mig 500 nya ord pa 30 dagar - Strategier for ordforrad',
  ja: '30日で500の新単語を習得 - 語彙構築戦略',
  es: 'Aprendi 500 palabras en 30 dias - Estrategias de vocabulario',
  ru: 'Выучил 500 новых слов за 30 дней - Стратегии расширения словаря',
};

const metaDescriptions: Record<string, string> = {
  en: 'Learn how spaced repetition, active recall, and word games helped me learn 500 new words in 30 days. Research-backed vocabulary building strategies that work.',
  he: 'גלו כיצד חזרה מרווחת, שליפה אקטיבית ומשחקי מילים עזרו לי ללמוד 500 מילים חדשות ב-30 יום. אסטרטגיות מבוססות מחקר.',
  sv: 'Lar dig hur utspridd repetition, aktiv aterkallelse och ordspel hjalpte mig att lara mig 500 nya ord pa 30 dagar.',
  ja: '間隔反復、能動的想起、ワードゲームで30日間に500の新単語を習得した方法。研究に裏付けされた語彙構築戦略。',
  es: 'Descubre como la repeticion espaciada, el recuerdo activo y los juegos de palabras me ayudaron a aprender 500 palabras nuevas en 30 dias.',
  ru: 'Как интервальное повторение, активное припоминание и словесные игры помогли мне выучить 500 новых слов за 30 дней. Проверенные стратегии расширения словаря.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: VocabularyPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
