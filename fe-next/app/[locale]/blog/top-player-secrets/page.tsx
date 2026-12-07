import { blogPostPage } from '@/components/seo/blogPostPage';
import SecretsPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'top-player-secrets';

const metaTitles: Record<string, string> = {
  en: '7 Word Game Secrets Top Players Use - Free Tips',
  he: '7 סודות של שחקני מילים מקצועיים',
  sv: '7 Hemligheter Toppspelare Använder i Ordspel',
  ja: 'トップワードゲームプレイヤーの7つの秘密',
  es: '7 Secretos de Jugadores Profesionales de Palabras',
  ru: '7 секретов топовых игроков в словесные игры',
};

const metaDescriptions: Record<string, string> = {
  en: 'Discover insider techniques that separate champions from casual players. Learn psychological tricks, practice methods, and strategies used by top word game players.',
  he: 'גלו טכניקות פנימיות שמפרידות בין אלופים לשחקנים מזדמנים. למדו טריקים פסיכולוגיים ושיטות אימון של שחקני מילים מובילים.',
  sv: 'Upptäck insidertekniker som skiljer mästare från nybörjare. Lär dig psykologiska trick och övningsmetoder.',
  ja: 'チャンピオンとカジュアルプレイヤーを分ける内部テクニックを発見。心理的トリック、練習方法、競技戦略を学ぶ。',
  es: 'Descubre técnicas internas que separan a los campeones. Aprende trucos psicológicos y estrategias competitivas.',
  ru: 'Откройте методики топовых игроков, которые их отделяют от любителей. Изучите психологические трюки, способы тренировки и стратегии профессионалов.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: SecretsPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
