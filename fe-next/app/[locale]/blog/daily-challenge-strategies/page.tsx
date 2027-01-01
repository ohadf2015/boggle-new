import { blogPostPage } from '@/components/seo/blogPostPage';
import StrategiesPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'daily-challenge-strategies';

const metaTitles: Record<string, string> = {
  en: 'Daily Word Wheel Strategies: Tips for the Daily Challenge',
  he: 'אסטרטגיות לאתגר המילים היומי: טיפים לניקוד גבוה יותר',
  sv: 'Dagliga ordhjulet: strategier och tips för utmaningen',
  ja: 'デイリーワードホイール攻略法：今日から使えるコツ',
  es: 'Estrategias para el reto diario de palabras: consejos',
  ru: 'Стратегии ежедневного челленджа: советы',
};

const metaDescriptions: Record<string, string> = {
  en: 'Simple habits for the daily word wheel: look first, start with short words, work the endings and know when to move on. Tips for Boggle-style boards too.',
  he: 'הרגלים פשוטים לאתגר המילים היומי: להסתכל קודם, להתחיל במילים קצרות, לעבוד על סיומות ולדעת מתי להמשיך הלאה.',
  sv: 'Enkla vanor för det dagliga ordhjulet: titta först, börja med korta ord, prova ändelser och vet när du ska gå vidare.',
  ja: 'デイリーワードホイールのシンプルな習慣。まず全体を見る、短い単語から始める、語尾を試す、行き詰まったら移る。',
  es: 'Hábitos sencillos para la rueda de palabras diaria: mirar primero, empezar por palabras cortas, probar terminaciones y saber cuándo seguir.',
  ru: 'Простые привычки для ежедневного челленджа: сначала осмотреться, начать с коротких слов, проверить окончания и вовремя пойти дальше.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: StrategiesPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
