import { blogPostPage } from '@/components/seo/blogPostPage';
import SecretsPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'top-player-secrets';

const metaTitles: Record<string, string> = {
  en: 'What Top Word Game Players Do Differently',
  he: 'מה שחקני מילים חזקים עושים אחרת',
  sv: 'Vad skickliga ordspelare gör annorlunda',
  ja: '強いワードゲームプレイヤーは何が違うのか',
  es: 'Qué hacen distinto los mejores jugadores de palabras',
  ru: 'Что сильные игроки в слова делают иначе',
};

const metaDescriptions: Record<string, string> = {
  en: 'What research on Scrabble experts found, how tournament players plan a turn, and the habits casual players can borrow.',
  he: 'מה גילו מחקרים על שחקני סקרבל מומחים, איך מתכננים תור בטורניר, ואילו הרגלים כל שחקן יכול לאמץ.',
  sv: 'Vad forskning om Scrabble-experter har visat, hur tävlingsspelare planerar ett drag och vilka vanor du kan låna.',
  ja: 'スクラブル上級者の研究でわかったこと、競技プレイヤーのターンの組み立て方、そして誰でも真似できる習慣。',
  es: 'Qué descubrieron los estudios sobre expertos en Scrabble, cómo planean un turno en los torneos y qué hábitos puedes copiar.',
  ru: 'Что показали исследования экспертов по Скрэбблу, как турнирные игроки планируют ход и какие привычки можно перенять.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: SecretsPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
