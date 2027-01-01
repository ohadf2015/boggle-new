import { strategyGuidePage } from '@/components/seo/strategyGuidePage';
import ClassicStrategyPageClient from './PageClient';
import { contentByLocale } from './content';

export const dynamic = 'force-dynamic';

const SLUG = 'classic-strategy';
const DATE_PUBLISHED = '2026-03-10';

const metaTitles: Record<string, string> = {
  en: 'Classic Mode Strategy Guide: Find More Words | LexiClash',
  he: 'מדריך אסטרטגיה למצב קלאסי: מצאו יותר מילים | לקסיקלאש',
  sv: 'Strategiguide för klassiskt läge: hitta fler ord | LexiClash',
  ja: 'クラシックモード攻略ガイド：もっと単語を見つけよう | LexiClash',
  es: 'Guía del modo Clásico: encuentra más palabras | LexiClash',
};

const metaDescriptions: Record<string, string> = {
  en: 'How to find more words in LexiClash Classic mode: a scanning order for the board, how to use your time, and how scoring rewards longer words.',
  he: 'איך למצוא יותר מילים במצב הקלאסי של לקסיקלאש: סדר סריקה של הלוח, ניצול הזמן, ואיך הניקוד מתגמל מילים ארוכות.',
  sv: 'Så hittar du fler ord i LexiClash klassiska läge: en ordning för att skanna brädet, hur du använder tiden och hur långa ord belönas.',
  ja: 'LexiClashクラシックモードで単語をもっと見つける方法。盤面を見る順番、時間の使い方、長い単語とスコアの関係。',
  es: 'Cómo encontrar más palabras en el modo Clásico de LexiClash: un orden para recorrer el tablero, cómo usar el tiempo y cómo puntúan las palabras largas.',
};

const page = strategyGuidePage({
  slug: SLUG,
  datePublished: DATE_PUBLISHED,
  metaTitles,
  metaDescriptions,
  contentByLocale,
  PageClient: ClassicStrategyPageClient,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
