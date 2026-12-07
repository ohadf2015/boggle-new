import { blogPostPage } from '@/components/seo/blogPostPage';
import BenefitsPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = '10-surprising-benefits-word-games';

const metaTitles: Record<string, string> = {
  en: '10 Benefits of Playing Word Games Daily - Science-Backed Results',
  he: '10 יתרונות מוכחים של משחקי מילים - למה שווה לשחק כל יום',
  sv: '10 Fördelar med Att Spela Ordspel Dagligen - Vetenskapligt Bevisat',
  ja: 'ワードゲームを毎日プレイする10の科学的メリット',
  es: '10 Beneficios de Jugar Juegos de Palabras Cada Día',
  ru: 'Я играл в словесные игры каждый день целый год. Вот что произошло на самом деле.',
};

const metaDescriptions: Record<string, string> = {
  en: 'Are there benefits to playing word games? Yes — 10 science-backed benefits of playing word games daily. From sharper memory to vocabulary building, learn why free word making games like Boggle and Wordle boost brain health. 19,000-person study results inside.',
  he: 'האם יש יתרונות למשחקי מילים? כן — 10 יתרונות מוכחים מדעית. משיפור הזיכרון ועד בניית אוצר מילים, למדו למה שווה לשחק משחקי מילים בעברית בחינם כל יום.',
  sv: 'Finns det fördelar med att spela ordspel? Ja — 10 vetenskapligt bevisade fördelar med dagligt spelande. Från skarpare minne till ordförrådsbyggande.',
  ja: 'ワードゲームをプレイするメリットは？科学的に証明された10の効果。記憶力向上から語彙構築まで、毎日の無料ワードゲームが脳の健康を高める理由。',
  es: '¿Hay beneficios de jugar juegos de palabras? Sí — 10 beneficios científicos de jugar diariamente. Desde mejor memoria hasta construcción de vocabulario.',
  ru: 'Есть ли пользу от словесных игр? Да — 10 научно доказанных преимуществ. От улучшенной памяти до развития словарного запаса, узнайте, почему ежедневные словесные игры полезны для здоровья мозга. Результаты исследования 19,000 человек.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: BenefitsPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
