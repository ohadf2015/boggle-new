import { blogPostPage } from '@/components/seo/blogPostPage';
import MultilingualPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'multilingual-word-learning';

const metaTitles: Record<string, string> = {
  en: 'Learn Languages Through Word Games: Free Tips',
  he: 'לימוד שפות דרך משחקי מילים: טיפים חינם',
  sv: 'Lär dig språk genom ordspel: gratis tips',
  ja: 'ワードゲームで言語を学ぶ：無料でできるヒント',
  es: 'Aprende idiomas con juegos de palabras: consejos gratis',
  ru: 'Учить языки через словесные игры: бесплатные советы',
};

const metaDescriptions: Record<string, string> = {
  en: 'Playing word games in more than one language: code-switching, false friends, what research found about a bilingual advantage, and practical ways to start.',
  he: 'לשחק משחקי מילים ביותר משפה אחת: ערבוב שפות, מילים מטעות, מה המחקר מצא על יתרון דו-לשוני, ואיך מתחילים.',
  sv: 'Ordspel på mer än ett språk: kodväxling, falska vänner, vad forskningen fann om en tvåspråkig fördel och hur du kommer igång.',
  ja: '複数の言語でワードゲームを遊ぶと何が起きるのか。言語の切り替え、「偽の友」、バイリンガル研究の結果、始め方のヒント。',
  es: 'Jugar en más de un idioma: cambio de código, falsos amigos, qué encontró la investigación sobre la ventaja bilingüe y cómo empezar.',
  ru: 'Словесные игры на нескольких языках: переключение, ложные друзья переводчика, что нашли исследования о преимуществе билингвов и с чего начать.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: MultilingualPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
