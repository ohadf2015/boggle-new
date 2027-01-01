import { blogPostPage } from '@/components/seo/blogPostPage';
import BrainTrainingPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'word-games-for-brain-training';

const metaTitles: Record<string, string> = {
  en: 'Are Word Games Good Brain Training? What the Research Says',
  he: 'האם משחקי מילים הם אימון מוח? מה המחקר אומר',
  sv: 'Ordspel som hjärnträning: vad forskningen säger',
  ja: 'ワードゲームは脳トレになる？研究でわかったこと',
  es: 'Juegos de palabras y entrenamiento cerebral: qué dice la investigación',
  ru: 'Словесные игры и тренировка мозга: что говорят исследования',
};

const metaDescriptions: Record<string, string> = {
  en: 'Do word games train your brain? What studies on brain training and word puzzles found, and where their limits are.',
  he: 'האם משחקי מילים מאמנים את המוח? מה מצאו המחקרים הגדולים על חידות ועל אפליקציות אימון מוח, ומה הם לא יכלו להראות.',
  sv: 'Tränar ordspel hjärnan? Vad de stora studierna om pussel och hjärnträningsappar fann, och vad de inte kunde visa.',
  ja: 'ワードゲームで脳は鍛えられるのか。パズルと脳トレアプリの大規模研究でわかったことと、わからなかったことを紹介します。',
  es: '¿Entrenan el cerebro los juegos de palabras? Qué encontraron los grandes estudios sobre pasatiempos y apps, y qué no pudieron demostrar.',
  ru: 'Тренируют ли словесные игры мозг? Что нашли крупные исследования о головоломках и приложениях и чего они не смогли показать.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: BrainTrainingPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
