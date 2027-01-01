import { strategyGuidePage } from '@/components/seo/strategyGuidePage';
import WordHuntStrategyPageClient from './PageClient';
import { contentByLocale } from './content';

export const dynamic = 'force-dynamic';

const SLUG = 'word-hunt-strategy';
const DATE_PUBLISHED = '2026-03-10';

const metaTitles: Record<string, string> = {
  en: 'How to Get Better at Word Hunt: Strategy Guide | LexiClash',
  he: 'איך להשתפר בציד מילים: מדריך אסטרטגיה | לקסיקלאש',
  sv: 'Bli bättre på Word Hunt: strategiguide | LexiClash',
  ja: 'ワードハント上達のコツ：攻略ガイド | LexiClash',
  es: 'Cómo mejorar en Word Hunt: guía de estrategia | LexiClash',
};

const metaDescriptions: Record<string, string> = {
  en: 'How to get better at Word Hunt: scan the letter grid, spot word families and keep finding long words, plus what is different in LexiClash Word Hunt.',
  he: 'איך להשתפר בציד מילים: לסרוק את לוח האותיות, לזהות משפחות של מילים ולהמשיך למצוא מילים ארוכות, ומה שונה בלקסיקלאש.',
  sv: 'Bli bättre på Word Hunt: läs av bokstavsrutnätet, hitta ordfamiljer och fortsätt hitta långa ord. Och vad som är annorlunda i LexiClash.',
  ja: 'ワードハントが上達するコツ。文字盤の見方、単語の仲間の見つけ方、長い単語を探し続ける方法と、LexiClashならではの違い。',
  es: 'Cómo mejorar en Word Hunt: recorrer la cuadrícula, detectar familias de palabras y encontrar palabras largas, y qué cambia en LexiClash.',
};

const page = strategyGuidePage({
  slug: SLUG,
  datePublished: DATE_PUBLISHED,
  metaTitles,
  metaDescriptions,
  contentByLocale,
  PageClient: WordHuntStrategyPageClient,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
