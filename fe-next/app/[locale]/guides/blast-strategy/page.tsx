import { strategyGuidePage } from '@/components/seo/strategyGuidePage';
import BlastStrategyPageClient from './PageClient';
import { contentByLocale } from './content';

export const dynamic = 'force-dynamic';

const SLUG = 'blast-strategy';
const DATE_PUBLISHED = '2026-03-10';

const metaTitles: Record<string, string> = {
  en: 'Blast Mode Strategy: Combos, Chains & High Scores | LexiClash',
  he: 'מצב בלאסט: קומבו, שרשראות וניקוד גבוה | לקסיקלאש',
  sv: 'Blast-läget: kombon, kedjor och höga poäng | LexiClash',
  ja: 'ブラストモード攻略：コンボ、チェーン、ハイスコア | LexiClash',
  es: 'Modo Blast: combos, cadenas y puntuaciones altas | LexiClash',
};

const metaDescriptions: Record<string, string> = {
  en: 'How LexiClash Blast mode works: building and keeping a combo, what each special tile does, and how to get more out of every move.',
  he: 'איך עובד מצב בלאסט של לקסיקלאש: איך בונים קומבו ושומרים עליו, מה עושה כל אריח מיוחד, ואיך להוציא יותר מכל מהלך.',
  sv: 'Så fungerar Blast-läget i LexiClash: hur du bygger och behåller en kombo, vad specialbrickorna gör och hur du får ut mer av varje drag.',
  ja: 'LexiClashブラストモードの仕組み。コンボのつなぎ方、特殊タイルの効果、1手を無駄にしない進め方を紹介します。',
  es: 'Cómo funciona el modo Blast de LexiClash: crear y mantener un combo, qué hace cada ficha especial y cómo sacar más de cada movimiento.',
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
