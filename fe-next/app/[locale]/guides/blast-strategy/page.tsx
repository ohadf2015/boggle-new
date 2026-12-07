import { strategyGuidePage } from '@/components/seo/strategyGuidePage';
import BlastStrategyPageClient from './PageClient';
import { contentByLocale } from './content';

export const dynamic = 'force-dynamic';

const SLUG = 'blast-strategy';
const DATE_PUBLISHED = '2026-03-10';

const metaTitles: Record<string, string> = {
  en: 'Blast Mode Mastery: Combos, Chains & High Scores | LexiClash',
  he: 'מצב בלאסט: קומבו, שרשראות וניקוד גבוה | לקסיקלאש',
  sv: 'Blast-lage Mesterskap: Kombos, Kedjor och Hogsta Poang | LexiClash',
  ja: 'ブラストモード攻略：コンボ、チェーン、ハイスコア | LexiClash',
  es: 'Dominio del Modo Blast: Combos, Cadenas y Puntajes Altos | LexiClash',
};

const metaDescriptions: Record<string, string> = {
  en: 'Master LexiClash Blast mode with combo strategies, tile effect guides, and chain techniques. Learn how to maintain high combo multipliers for maximum scores.',
  he: 'שלטו במצב בלאסט של לקסיקלאש עם אסטרטגיות קומבו, מדריכי אפקטי אריחים וטכניקות שרשור.',
  sv: 'Bemestra LexiClash Blast-lage med kombostrategier, platteffektguider och kedjetekniker.',
  ja: 'LexiClashブラストモードをコンボ戦略、タイルエフェクトガイド、チェーンテクニックでマスター。',
  es: 'Domina el modo Blast de LexiClash con estrategias de combo, guias de efectos de fichas y tecnicas de encadenamiento.',
};

const page = strategyGuidePage({
  slug: SLUG,
  datePublished: DATE_PUBLISHED,
  metaTitles,
  metaDescriptions,
  contentByLocale,
  PageClient: BlastStrategyPageClient,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
