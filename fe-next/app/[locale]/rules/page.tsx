import { SeoKitBlock } from '@/components/landing/SeoKitBlock';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { GuidesCalloutLink } from '@/components/seo/GuidesCalloutLink';
import { EducationCalloutLink } from '@/components/seo/EducationCalloutLink';
import { EsScrabbleCrossLink } from '@/components/seo/EsScrabbleCrossLink';
import RulesPageClient from './PageClient';

export const revalidate = 86400;

const seoContent: Record<string, {
  title: string;
  description: string;
  features: string[];
  faq: { question: string; answer: string }[];
}> = {
  en: {
    title: 'LexiClash Rules — How to Play Every Game Mode',
    description:
      'Learn how to play LexiClash, the free multiplayer word game. This page covers the complete rules for all six game modes: Classic, Word Hunt, Blast, Wheel Rush, Adventure, and Brain Training. Understand scoring, combos, time bonuses, and how words are validated against our dictionaries. New players can start with Classic; the rest covers what changes from mode to mode.',
    features: [
      'Classic Mode: Find words on a 4×4 or 5×5 grid within a timed round — longer words score far more points',
      'Word Hunt Mode: One secret word is hidden on the board, and the words you find give you clues to it',
      'Blast Mode: Fast-paced explosive rounds where finding words clears tiles and triggers chain reactions',
      'Wheel Rush Mode: Everyone gets the same letter wheel, and every word must use the centre letter',
      'Adventure Mode: 70 levels in 10 worlds, with boss fights and star ratings',
      'Brain Training: Four word drills — Lightning Round, Rare Gems, Combo Master, Memory Hunt',
      'Scoring system: Points scale with word length (3 letters = 10 points, 4 = 20, 5 = 50, 6 = 100, 7 = 200, 8+ = 500)',
      'Combo chains: Find words in quick succession to earn bonus points, with bigger bonuses for longer words',
      'Dictionary validation: Every word checked against curated dictionaries for English, Hebrew, Swedish, Japanese, Spanish, and Russian',
      'Fair play: All players see the same grid, same timer, same dictionary',
    ],
    faq: [
      {
        question: 'How does scoring work in LexiClash?',
        answer:
          'Scoring is based on word length. A three-letter word scores 10 points, four letters 20, five letters 50, six letters 100, seven letters 200, and eight letters or more 500. Combo chains add bonus points when you find words in quick succession.',
      },
      {
        question: 'What dictionaries does LexiClash use?',
        answer:
          'LexiClash uses curated word lists validated for each supported language. English uses a comprehensive dictionary of common and uncommon words. Hebrew, Swedish, Japanese, Spanish, and Russian each have dedicated dictionaries suited to their language structure. Proper nouns, abbreviations, and slang are excluded.',
      },
      {
        question: 'How do I connect letters to form a word?',
        answer:
          'Swipe across adjacent letters (horizontally, vertically, or diagonally) on mobile, or click and drag on desktop. Each letter tile can only be used once per word. Letters must be directly adjacent to each other — you cannot skip tiles.',
      },
      {
        question: 'What is a combo chain and how do I get one?',
        answer:
          'A combo chain builds when you find multiple valid words in quick succession without long pauses. The combo level goes up with each word, and each level adds a bigger bonus, most of all on longer words. The chain breaks if you wait too long between words or submit an invalid word.',
      },
      {
        question: 'Can I play LexiClash in different languages?',
        answer:
          'Yes — LexiClash supports six languages: English, Hebrew (with full right-to-left interface support), Swedish, Japanese, Spanish, and Russian. Each language has its own validated dictionary and the entire game interface is translated. Switch languages from the settings menu at any time.',
      },
    ],
  },
  he: {
    title: 'חוקי LexiClash — איך משחקים בכל מצבי המשחק',
    description:
      'למדו איך לשחק ב-LexiClash, משחק המילים המרובה משתתפים החינמי. דף זה מכסה את החוקים המלאים לכל שישה מצבי המשחק: קלאסי, ציד מילים, בלאסט, גלגל מילים, הרפתקה ואימון מוח. הבינו את מערכת הניקוד, הקומבואים, בונוסי הזמן ואיך מילים מאומתות מול המילונים שלנו.',
    features: [
      'מצב קלאסי: מצאו מילים על לוח 4×4 או 5×5 בסבב מתוזמן',
      'ניקוד: נקודות עולות עם אורך המילה — מילים ארוכות שוות הרבה יותר',
      'שרשראות קומבו: מצאו מילים ברצף מהיר וקבלו נקודות בונוס',
      'אימות מילון: כל מילה נבדקת מול מילונים מאורגנים לכל שפה',
      'משחק הוגן: כל השחקנים רואים את אותו לוח, אותו טיימר, אותו מילון',
    ],
    faq: [
      {
        question: 'איך עובד הניקוד ב-LexiClash?',
        answer:
          'הניקוד מבוסס על אורך המילה. מילה בת 3 אותיות שווה 10 נקודות, 4 אותיות — 20, 5 אותיות — 50, 6 אותיות — 100, 7 אותיות — 200, ו-8 אותיות ומעלה — 500. רצף מהיר של מילים מוסיף נקודות קומבו.',
      },
      {
        question: 'איך מחברים אותיות ליצירת מילה?',
        answer:
          'החליקו על אותיות סמוכות (אופקית, אנכית או אלכסונית) בנייד, או לחצו וגררו בדסקטופ. כל אות אפשר להשתמש בה רק פעם אחת לכל מילה.',
      },
    ],
  },
  sv: {
    title: 'LexiClash-regler — Hur man spelar alla spellägen',
    description:
      'Lär dig spela LexiClash, det gratis multiplayer-ordspelet. Den här sidan täcker de kompletta reglerna för alla sex spellägen: Klassiskt, Ordjakt, Blast, Ordhjul, Äventyr och Hjärnträning. Förstå poängsättning, kombos, tidsbonusar och ordvalidering.',
    features: [
      'Klassiskt läge: Hitta ord på ett 4×4 eller 5×5 rutnät inom en tidsbegränsad runda',
      'Poäng skalas med ordlängd — längre ord ger mycket fler poäng',
      'Kombokedjor: Hitta ord i snabb följd och få bonuspoäng',
      'Ordboksvalidering: Varje ord kontrolleras mot kurerade ordlistor för varje språk',
      'Rättvist spel: Alla spelare ser samma rutnät, samma timer, samma ordbok',
    ],
    faq: [
      {
        question: 'Hur fungerar poängsättningen i LexiClash?',
        answer:
          'Poängen baseras på ordlängd. Ett ord på tre bokstäver ger 10 poäng, fyra ger 20, fem ger 50, sex ger 100, sju ger 200 och åtta eller fler ger 500. Ord i snabb följd ger dessutom kombobonus.',
      },
      {
        question: 'Hur kopplar jag ihop bokstäver för att bilda ett ord?',
        answer:
          'Svep över intilliggande bokstäver (horisontellt, vertikalt eller diagonalt) på mobilen, eller klicka och dra på datorn. Varje bokstav kan bara användas en gång per ord.',
      },
    ],
  },
  ja: {
    title: 'LexiClashルール — 全ゲームモードの遊び方',
    description:
      'LexiClashの遊び方を学びましょう。無料マルチプレイヤーワードゲームの全6モード（クラシック、ワードハント、ブラスト、ワードホイール、アドベンチャー、脳トレ）の完全なルールを解説します。スコアリング、コンボ、タイムボーナス、辞書バリデーションについて理解しましょう。',
    features: [
      'クラシックモード：タイムリミット内に4×4または5×5グリッドで単語を見つける',
      'スコアは単語の長さに応じて増加 — 長い単語ほど大きく得点が伸びる',
      'コンボチェーン：素早く連続で単語を見つけるとボーナスポイント',
      '辞書バリデーション：各言語の厳選された辞書で全単語をチェック',
      'フェアプレイ：全プレイヤーが同じグリッド、同じタイマー、同じ辞書',
    ],
    faq: [
      {
        question: 'LexiClashのスコアリングはどう機能しますか？',
        answer:
          'スコアは単語の長さに基づきます。3文字は10ポイント、4文字は20、5文字は50、6文字は100、7文字は200、8文字以上は500ポイントです。続けて素早く見つけるとコンボボーナスが加わります。',
      },
      {
        question: '文字をつなげて単語を作るには？',
        answer:
          'モバイルでは隣接する文字を（水平、垂直、斜めに）スワイプ、デスクトップではクリック＆ドラッグします。各文字は1単語につき1回のみ使用可能です。',
      },
    ],
  },
  es: {
    title: 'Reglas de LexiClash — Cómo jugar en todos los modos',
    description:
      'Aprende a jugar LexiClash, el juego de palabras multijugador gratuito. Esta página cubre las reglas completas para los seis modos de juego: Clásico, Caza de Palabras, Blast, Rueda de Palabras, Aventura y Entrenamiento Cerebral. Comprende la puntuación, los combos, los bonos de tiempo y la validación de palabras.',
    features: [
      'Modo Clásico: Encuentra palabras en un tablero 4×4 o 5×5 en una ronda cronometrada',
      'La puntuación escala con la longitud de la palabra — las palabras más largas valen mucho más',
      'Cadenas de combo: Encuentra palabras seguidas para sumar puntos extra',
      'Validación de diccionario: Cada palabra se verifica contra diccionarios curados para cada idioma',
      'Juego limpio: Todos los jugadores ven el mismo tablero, mismo temporizador, mismo diccionario',
    ],
    faq: [
      {
        question: '¿Cómo funciona la puntuación en LexiClash?',
        answer:
          'La puntuación se basa en la longitud de la palabra. Una palabra de 3 letras vale 10 puntos, de 4 vale 20, de 5 vale 50, de 6 vale 100, de 7 vale 200 y de 8 o más vale 500. Si encadenas palabras seguidas, el combo suma puntos extra.',
      },
      {
        question: '¿Cómo conecto letras para formar una palabra?',
        answer:
          'Desliza sobre letras adyacentes (horizontal, vertical o diagonalmente) en móvil, o haz clic y arrastra en escritorio. Cada letra solo puede usarse una vez por palabra.',
      },
    ],
  },
};

export default async function RulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const content = seoContent[locale] ?? seoContent.en;
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  const breadcrumbItems = [
    { name: 'LexiClash', url: `https://www.lexiclash.live/${locale}` },
    { name: 'Rules', url: `https://www.lexiclash.live/${locale}/rules` },
  ];
  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbItems} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <RulesPageClient>
        <div className="flex flex-col gap-4 empty:hidden">
          <GuidesCalloutLink locale={locale} />
          <EducationCalloutLink locale={locale} />
          <EsScrabbleCrossLink locale={locale} anchorVariant="query" />
        </div>
        <SeoKitBlock
          title={content.title}
          description={content.description}
          features={content.features}
          faq={content.faq}
        />
      </RulesPageClient>
    </>
  );
}
