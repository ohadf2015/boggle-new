import { blogPostPage } from '@/components/seo/blogPostPage';
import BenefitsPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = '10-surprising-benefits-word-games';

const metaTitles: Record<string, string> = {
  en: 'Benefits of Playing Word Games Daily: What Studies Say',
  he: 'יתרונות של משחקי מילים: מה המחקרים אומרים',
  sv: 'Fördelar med att spela ordspel dagligen: vad studierna säger',
  ja: 'ワードゲームを毎日遊ぶメリットは？研究が示すこと',
  es: 'Beneficios de jugar a juegos de palabras: qué dicen los estudios',
  ru: 'Польза словесных игр: что говорят исследования',
};

const metaDescriptions: Record<string, string> = {
  en: 'Are there benefits to playing word games every day? What studies of crosswords, Scrabble players and learning games found, and how far to trust each one.',
  he: 'האם יש יתרונות למשחקי מילים כל יום? מה מצאו מחקרים על תשבצים, שחקני סקראבל ומשחקי למידה, וכמה אפשר לסמוך עליהם.',
  sv: 'Finns det fördelar med att spela ordspel varje dag? Vad studier av korsord, Scrabble-spelare och inlärningsspel fann, och hur säkra svaren är.',
  ja: 'ワードゲームを毎日遊ぶメリットはあるのか。クロスワード、スクラブル、学習ゲームの研究でわかったことと、その確かさを整理します。',
  es: '¿Tiene beneficios jugar a juegos de palabras cada día? Qué encontraron los estudios sobre crucigramas, Scrabble y juegos para aprender, y cuánto fiarse.',
  ru: 'Есть ли польза от словесных игр каждый день? Что показали исследования кроссвордов, Скрэббла и обучающих игр и насколько им можно верить.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: BenefitsPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
