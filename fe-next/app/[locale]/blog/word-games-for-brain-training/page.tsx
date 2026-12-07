import { blogPostPage } from '@/components/seo/blogPostPage';
import BrainTrainingPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'word-games-for-brain-training';

const metaTitles: Record<string, string> = {
  en: 'Benefits of Playing Word Making Games for Brain Training (Research)',
  he: 'יתרונות של משחקי מילים לאימון המוח - מה המחקר אומר',
  sv: 'Fördelar med Ordspel för Hjärnträning - Vad Forskningen Säger',
  ja: 'ワードゲームで脳トレ - プレイするメリットを研究が証明',
  es: 'Beneficios de Jugar Juegos de Palabras para el Cerebro (Investigación)',
  ru: 'Словесные игры для здоровья мозга - Что говорят исследования',
};

const metaDescriptions: Record<string, string> = {
  en: 'What are the benefits of playing word making games? A 19,000-person study shows word games beat brain training apps for cognitive health. Evidence-based analysis of why free word games like Boggle and Wordle are better than Lumosity for brain training.',
  he: 'מה היתרונות של משחקי מילים לאימון המוח? מחקר על 19,000 משתתפים מראה שמשחקי מילים מנצחים אפליקציות אימון מוח. ניתוח מבוסס ראיות.',
  sv: 'Vilka är fördelarna med att spela ordspel? En studie med 19 000 deltagare visar att ordspel slår hjärnträningsappar. Evidensbaserad analys.',
  ja: 'ワードゲームのプレイにどんなメリットがあるか？19,000人の研究がワードゲームは脳トレアプリよりも認知機能に効果的と証明。',
  es: '¿Cuáles son los beneficios de jugar juegos de palabras? Un estudio con 19.000 participantes muestra que superan a las apps de entrenamiento cerebral.',
  ru: 'Какие преимущества словесных игр для мозга? Исследование на 19 000 человек показывает, что словесные игры лучше приложений для тренировки мозга. Научный анализ.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: BrainTrainingPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
