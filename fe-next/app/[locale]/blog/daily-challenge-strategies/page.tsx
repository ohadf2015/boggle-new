import { blogPostPage } from '@/components/seo/blogPostPage';
import StrategiesPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'daily-challenge-strategies';

const metaTitles: Record<string, string> = {
  en: 'Daily Word Wheel Strategies - Tips to Beat the Daily Challenge',
  he: 'אסטרטגיות לאתגר המילים היומי - טיפים למקסום ניקוד',
  sv: 'Dagliga Ordhjulet Strategier - Tips för Att Vinna Utmaningen',
  ja: 'デイリーワードホイール攻略法 - 世界記録への道',
  es: 'Estrategias para el Reto Diario de Palabras - Tips para Ganar',
  ru: 'Стратегии ежедневного челленджа - советы для победы',
};

const metaDescriptions: Record<string, string> = {
  en: 'Master the daily word wheel challenge with expert strategies. Learn proven tactics to find more words, maximize your score, and climb leaderboards in free daily word puzzle games like Wordle and Boggle. Tips for word hunt and competitive word finding.',
  he: 'שלטו באתגר המילים היומי עם אסטרטגיות מומחים. למדו טקטיקות מוכחות למקסום הציון שלכם במשחקי מילים יומיים. כמו וורדל אבל עם מרובה משתתפים.',
  sv: 'Bemästra det dagliga ordhjulet med expertstrategier. Lär dig beprövade taktiker för att maximera din poäng i dagliga ordutmaningar.',
  ja: 'デイリーワードホイールチャレンジをマスターする攻略法。世界記録に挑戦！スコアを最大化しリーダーボードを上るための実証済みの戦術。',
  es: 'Domina el reto diario de la rueda de palabras con estrategias expertas. Tácticas probadas para maximizar tu puntuación y subir en la clasificación.',
  ru: 'Освойте стратегии ежедневного словесного челленджа. Проверенные тактики для поиска больше слов, максимизации очков и подъёма в рейтингах. Советы для игроков.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: StrategiesPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
