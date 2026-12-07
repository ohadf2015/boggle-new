import { blogPostPage } from '@/components/seo/blogPostPage';
import MentalHealthPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'word-games-and-mental-health';

const metaTitles: Record<string, string> = {
  en: 'Benefits of Playing Word Games for Mental Health & Anxiety Relief',
  he: 'יתרונות של משחקי מילים לבריאות הנפש - הפחתת חרדה ולחץ',
  sv: 'Fördelar med Ordspel för Mental Hälsa & Ångestlindring',
  ja: 'ワードゲームのメンタルヘルスへの効果 - 不安解消とストレス軽減',
  es: 'Beneficios de Jugar Juegos de Palabras para la Salud Mental',
  ru: 'Словесные игры и психическое здоровье - снижение тревоги и стресса',
};

const metaDescriptions: Record<string, string> = {
  en: 'Discover how word games can help manage anxiety through flow states, cognitive displacement, and daily rituals. Personal story backed by psychology research.',
  he: 'גלו כיצד משחקי מילים יכולים לעזור בניהול חרדה דרך מצבי זרימה, עקירה קוגניטיבית וטקסים יומיים. סיפור אישי מגובה במחקר פסיכולוגי.',
  sv: 'Upptäck hur ordspel kan hjälpa hantera ångest genom flow-tillstånd, kognitiv undanträngning och dagliga ritualer. Personlig berättelse stödd av psykologisk forskning.',
  ja: 'フロー状態、認知的置換、日課の儀式を通じて、ワードゲームが不安管理にどう役立つかを発見。心理学研究に裏付けられた個人的な物語。',
  es: 'Descubre cómo los juegos de palabras pueden ayudar a manejar la ansiedad a través de estados de flujo, desplazamiento cognitivo y rituales diarios.',
  ru: 'Узнайте, как словесные игры помогают управлять тревогой через flow-состояния, когнитивное вытеснение и ежедневные ритуалы. История, подкреплённая психологическими исследованиями.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: MentalHealthPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
