import { blogPostPage } from '@/components/seo/blogPostPage';
import MultiplayerSocialPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'multiplayer-word-games-social';

const metaTitles: Record<string, string> = {
  en: 'Online Multiplayer Word Games Free - Why Playing With Friends Is Better',
  he: 'משחקי מילים מרובה משתתפים אונליין חינם - למה עם חברים זה טוב יותר',
  sv: 'Multiplayer Ordspel Online Gratis - Varfor Spela Med Vanner Ar Battre',
  ja: 'オンラインマルチプレイヤーワードゲーム無料 - 友達と遊ぶと別次元',
  es: 'Juegos de Palabras Multijugador Online Gratis - Jugar Con Amigos Es Mejor',
  ru: 'Онлайн словесные игры мультиплеер бесплатно - почему с друзьями лучше',
};

const metaDescriptions: Record<string, string> = {
  en: 'Looking for online multiplayer word games free to play with friends? Discover why multiplayer word games like Boggle and Words With Friends boost your brain more than solo play. No download needed — play web-based multiplayer word games instantly.',
  he: 'מחפשים משחקי מילים מרובה משתתפים אונליין חינם? גלו למה משחקי מילים עם חברים מגבירים את המוח יותר ממשחק יחיד. ללא הורדה.',
  sv: 'Letar du efter multiplayer ordspel online gratis? Upptack varfor ordspel med vanner starker hjarnan mer an solospel. Ingen nedladdning kravs.',
  ja: 'オンラインマルチプレイヤーワードゲームを無料で探していますか？友達とのワードゲームがソロプレイよりも脳を活性化する理由を発見。ダウンロード不要。',
  es: '¿Buscas juegos de palabras multijugador online gratis? Descubre por que jugar con amigos potencia tu cerebro mas que jugar solo. Sin descargas.',
  ru: 'Ищешь бесплатные онлайн словесные игры с друзьями? Узнай, почему игры с противниками улучшают мозг лучше, чем одиночная игра. Без загрузки — играй сразу в браузере.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: MultiplayerSocialPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
