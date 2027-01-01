import { blogPostPage } from '@/components/seo/blogPostPage';
import MultiplayerSocialPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'multiplayer-word-games-social';

const metaTitles: Record<string, string> = {
  en: 'Online Multiplayer Word Games: Free Ways to Play With Friends',
  he: 'משחקי מילים מרובי משתתפים אונליין חינם: לשחק עם חברים',
  sv: 'Ordspel online gratis med vänner',
  ja: '友達と遊べる無料オンラインワードゲーム',
  es: 'Juegos de palabras multijugador online gratis con amigos',
  ru: 'Словесные игры онлайн с друзьями бесплатно',
};

const metaDescriptions: Record<string, string> = {
  en: 'Free online word games to play with friends: what changes when everyone shares a board, how to host a round, and how to keep it fun for mixed levels.',
  he: 'משחקי מילים אונליין חינם עם חברים: מה משתנה כשכולם על אותו לוח, איך מארחים סיבוב, ואיך שומרים על כיף כשהרמות שונות.',
  sv: 'Gratis ordspel online med vänner: vad som ändras när alla delar bräde, hur du startar en runda och hur det blir kul för olika nivåer.',
  ja: '友達と無料で遊べるオンラインワードゲーム。同じ盤面を囲むと何が変わるのか、部屋の作り方、レベル差があっても楽しむコツ。',
  es: 'Juegos de palabras online gratis con amigos: qué cambia al compartir tablero, cómo organizar una ronda y cómo divertirse con niveles distintos.',
  ru: 'Бесплатные словесные игры онлайн с друзьями: что меняется на общей доске, как собрать раунд и как играть людям разного уровня.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: MultiplayerSocialPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
