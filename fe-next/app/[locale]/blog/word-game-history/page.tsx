import { blogPostPage } from '@/components/seo/blogPostPage';
import WordGameHistoryPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'word-game-history';

const metaTitles: Record<string, string> = {
  en: 'History of Word Games: From Riddles to Wordle',
  he: 'ההיסטוריה של משחקי מילים: מחידות ועד וורדל',
  sv: 'Ordspelens historia: från gåtor till Wordle',
  ja: 'ワードゲームの歴史：なぞなぞからWordleまで',
  es: 'Historia de los juegos de palabras: de los acertijos a Wordle',
  ru: 'История словесных игр: от загадок до Wordle',
};

const metaDescriptions: Record<string, string> = {
  en: 'The history of word games, with sources: riddles on clay tablets, the crossword craze, how Scrabble and Boggle began, and the rise of Wordle.',
  he: 'ההיסטוריה של משחקי מילים, עם מקורות: חידות על לוחות חימר, שיגעון התשבצים, איך נולדו סקרבל ובוגל, והעלייה של וורדל.',
  sv: 'Ordspelens historia, med källor: gåtor på lertavlor, korsordsfebern, hur Scrabble och Boggle började och Wordles genombrott.',
  ja: '出典付きでたどるワードゲームの歴史。粘土板のなぞなぞ、クロスワードの大流行、スクラブルとボグルの誕生、そしてWordle。',
  es: 'La historia de los juegos de palabras, con fuentes: acertijos en tablillas, la fiebre de los crucigramas, el origen de Scrabble y Boggle, y Wordle.',
  ru: 'История словесных игр с источниками: загадки на глиняных табличках, кроссвордный бум, как появились Скрэббл и Boggle, и успех Wordle.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: WordGameHistoryPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
