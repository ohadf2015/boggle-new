import { strategyGuidePage } from '@/components/seo/strategyGuidePage';
import WordHuntStrategyPageClient from './PageClient';
import { contentByLocale } from './content';

export const dynamic = 'force-dynamic';

const SLUG = 'word-hunt-strategy';
const DATE_PUBLISHED = '2026-03-10';

const metaTitles: Record<string, string> = {
  en: 'How to Get Better at Word Hunt — Strategy Guide | LexiClash',
  he: 'אסטרטגיית ציד מילים: מצאו את המילה הנסתרת בפחות ניסיונות | לקסיקלאש',
  sv: 'Word Hunt Strategi: Hitta det Dolda Ordet pa Farre Forsok | LexiClash',
  ja: 'ワードハント攻略：より少ない試行で隠された単語を見つける | LexiClash',
  es: 'Estrategia Word Hunt: Encuentra la Palabra Oculta en Menos Intentos | LexiClash',
};

const metaDescriptions: Record<string, string> = {
  en: 'Learn how to get better at Word Hunt fast: eliminate letters, read clues, and deduce the hidden word in fewer guesses. Free LexiClash guide.',
  he: 'שלטו בציד מילים של לקסיקלאש עם אסטרטגיות אלימינציה, פירוש רמזים וטכניקות דדוקציה מתקדמות.',
  sv: 'Bemestra LexiClash Word Hunt med elimineringsstrategier, ledtradstolkning och avancerade deduktionstekniker.',
  ja: 'LexiClashワードハントを消去法、ヒントの解釈、高度な推論テクニックでマスター。',
  es: 'Domina Word Hunt de LexiClash con estrategias de eliminacion, interpretacion de pistas y tecnicas avanzadas de deduccion.',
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
