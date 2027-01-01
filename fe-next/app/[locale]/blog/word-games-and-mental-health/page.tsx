import { blogPostPage } from '@/components/seo/blogPostPage';
import MentalHealthPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'word-games-and-mental-health';

const metaTitles: Record<string, string> = {
  en: 'Word Games and Mental Health: What the Research Says',
  he: 'משחקי מילים ובריאות הנפש: מה המחקר אומר',
  sv: 'Ordspel och psykisk hälsa: vad forskningen säger',
  ja: 'ワードゲームとメンタルヘルス：研究からわかること',
  es: 'Juegos de palabras y salud mental: qué dice la investigación',
  ru: 'Словесные игры и психическое здоровье: что говорят исследования',
};

const metaDescriptions: Record<string, string> = {
  en: 'Can a word game help you unwind? What studies say about flow, racing thoughts and breaks, where the evidence stops, and when to talk to a professional.',
  he: 'האם משחק מילים יכול לעזור להירגע? מה המחקרים אומרים על זרימה, מחשבות טורדניות והפסקות, ומתי כדאי לפנות לאיש מקצוע.',
  sv: 'Kan ett ordspel hjälpa dig att varva ner? Vad studier säger om flow, grubblande och pauser, och när det är bättre att söka hjälp.',
  ja: 'ワードゲームは気分転換になるのか。フロー、ぐるぐる回る考え、休憩についての研究と、専門家に相談すべき場合を紹介します。',
  es: '¿Puede un juego de palabras ayudarte a desconectar? Qué dicen los estudios sobre el flujo, los pensamientos en bucle y los descansos, y cuándo pedir ayuda.',
  ru: 'Помогает ли игра в слова отдохнуть? Что исследования говорят о потоке, навязчивых мыслях и перерывах и когда лучше обратиться к специалисту.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: MentalHealthPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
