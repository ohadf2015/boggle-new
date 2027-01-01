import type { Metadata } from 'next';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import { GamePageSeoContent } from '@/components/seo/GamePageSeoContent';
import CommunityPageClient from './PageClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'community', path: '/community', locale });
}

const seoContent: Record<string, { title: string; description: string; features: string[]; faq: { question: string; answer: string }[] }> = {
  en: {
    title: 'Community Word Game Boards - Create & Share Custom Puzzles',
    description: 'Play word game boards made by other players, or build your own: pick the words, add a title and a cover image, and share the board with friends.',
    features: [
      'Create custom word game boards with your own words and cover image',
      'Share your word puzzle boards with friends and the community',
      'Browse and play boards made by other players',
      'See the difficulty of each board before you play',
    ],
    faq: [
      { question: 'How do I create my own custom word game board?', answer: 'Open the board creator, add the words you want hidden in the grid, and it builds a board around them. Give it a title and, if you like, a cover image, then share it with its own link.' },
      { question: 'Are community word game boards free to play?', answer: 'Yes, all community-created boards are free to play. Browse the library, pick any board, and start playing instantly.' },
      { question: 'Can I create my own word puzzle with custom words?', answer: 'Yes. You choose the words and the board creator builds a grid that contains them. It works out the difficulty for you.' },
      { question: 'How do community word games work?', answer: 'Players publish their boards to the community hub, where anyone can browse and play them.' },
      { question: 'What makes LexiClash community boards different?', answer: 'Each board is built around words another player picked, so you are searching for their words instead of a random grid.' },
    ],
  },
  he: {
    title: 'לוחות משחק מילים קהילתיים - צרו ושתפו פאזלים מותאמים אישית',
    description: 'שחקו בלוחות משחק מילים ששחקנים אחרים יצרו, או בנו לוח משלכם: בוחרים מילים, מוסיפים כותרת ותמונת שער ומשתפים עם חברים.',
    features: [
      'צרו לוחות משחק מילים מותאמים אישית עם המילים ותמונת השער שלכם',
      'שתפו לוחות פאזל עם חברים ועם הקהילה',
      'עיינו ושחקו בלוחות ששחקנים אחרים יצרו',
      'ראו את רמת הקושי של כל לוח לפני שמשחקים',
    ],
    faq: [
      { question: 'כיצד יוצרים לוח משחק מילים מותאם אישית?', answer: 'פותחים את כלי יצירת הלוחות, מוסיפים את המילים שרוצים להחביא, והכלי בונה סביבן לוח. נותנים כותרת, אפשר להוסיף תמונת שער, ומשתפים בקישור.' },
      { question: 'האם לוחות קהילתיים חינמיים לשחקן?', answer: 'כן, כל הלוחות שנוצרו על ידי הקהילה חינמיים לשחקן. עיינו בספרייה, בחרו לוח ושחקו מיידית.' },
      { question: 'מה מייחד את לוחות הקהילה של LexiClash?', answer: 'כל לוח בנוי סביב מילים ששחקן אחר בחר, כך שמחפשים את המילים שלו ולא לוח אקראי.' },
    ],
  },
  ja: {
    title: 'コミュニティワードゲームボード - カスタムパズルを作成・共有',
    description: 'ほかのプレイヤーが作ったワードゲームボードで遊べます。自分で単語を選び、タイトルとカバー画像を付けてボードを作り、友達と共有することもできます。',
    features: [
      '好きな単語とカバー画像でカスタムワードゲームボードを作成',
      '友達やコミュニティとボードを共有',
      'ほかのプレイヤーが作ったボードを探して遊ぶ',
    ],
    faq: [],
  },
  sv: {
    title: 'Gemenskapsskapade Ordspelsbräden - Skapa och Dela Ordpussel',
    description: 'Spela ordspelsbräden som andra spelare har gjort, eller skapa egna: välj ord, lägg till en titel och en omslagsbild och dela brädet med vänner.',
    features: [
      'Skapa anpassade ordspelsbräden med egna ord och en omslagsbild',
      'Dela dina pusselbrädor med vänner och gemenskapen',
    ],
    faq: [],
  },
  es: {
    title: 'Tableros de Juego de Palabras Comunitarios - Crea y Comparte Puzzles',
    description: 'Juega tableros de palabras hechos por otros jugadores o crea el tuyo: elige las palabras, añade un título y una imagen de portada y compártelo con amigos.',
    features: [
      'Crea tableros de juegos de palabras personalizados con tus propias palabras e imagen de portada',
      'Comparte tus tableros de puzzles con amigos y la comunidad',
      'Explora y juega tableros hechos por otros jugadores',
      'Mira la dificultad de cada tablero antes de jugar',
    ],
    faq: [
      { question: '¿Cómo creo un tablero de juego de palabras personalizado?', answer: 'Abre el creador de tableros, añade las palabras que quieres esconder y él arma el tablero. Ponle un título y, si quieres, una imagen de portada, y compártelo con su enlace.' },
      { question: '¿Son gratuitos los tableros de la comunidad?', answer: 'Sí, todos los tableros creados por la comunidad son gratuitos. Explora la biblioteca, elige cualquier tablero y empieza a jugar al instante.' },
      { question: '¿Puedo crear mi propio puzzle de palabras con palabras personalizadas?', answer: 'Sí. Tú eliges las palabras y el creador arma un tablero que las contiene. La dificultad se calcula sola.' },
    ],
  },
};

export default async function CommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const content = seoContent[locale as keyof typeof seoContent] ?? seoContent.en;
  return (
    <>
      <CommunityPageClient />
      <GamePageSeoContent
        title={content.title}
        description={content.description}
        features={content.features}
        faq={content.faq}
      />
    </>
  );
}
