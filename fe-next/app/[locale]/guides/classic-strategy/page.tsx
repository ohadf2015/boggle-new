import { strategyGuidePage } from '@/components/seo/strategyGuidePage';
import ClassicStrategyPageClient from './PageClient';
import { contentByLocale } from './content';

export const dynamic = 'force-dynamic';

const SLUG = 'classic-strategy';
const DATE_PUBLISHED = '2026-03-10';

const metaTitles: Record<string, string> = {
  en: 'Classic Mode Strategy Guide - Find More Words, Score Higher | LexiClash',
  he: 'מדריך אסטרטגיה למצב קלאסי - מצאו יותר מילים | לקסיקלאש',
  sv: 'Strategiguide for Klassiskt Lage - Hitta Fler Ord | LexiClash',
  ja: 'クラシックモード攻略ガイド - もっと単語を見つけよう | LexiClash',
  es: 'Guia de Estrategia Modo Clasico - Encuentra Mas Palabras | LexiClash',
};

const metaDescriptions: Record<string, string> = {
  en: 'Master LexiClash Classic mode with proven scanning patterns, time management tips, and scoring strategies. Learn the corner-edge-center technique used by top 10% players.',
  he: 'שלטו במצב קלאסי של לקסיקלאש עם טכניקות סריקה מוכחות, ניהול זמן ואסטרטגיות ניקוד. למדו את טכניקת פינה-שוליים-מרכז.',
  sv: 'Bemestra LexiClash Klassiskt lage med bevisade skanningsmonster, tidshanteringstips och poangstrategier.',
  ja: 'LexiClashクラシックモードを実証済みのスキャンパターン、時間管理のヒント、スコアリング戦略でマスターしましょう。',
  es: 'Domina el modo Clasico de LexiClash con patrones de escaneo probados, consejos de gestion del tiempo y estrategias de puntuacion.',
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
