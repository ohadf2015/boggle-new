import type { Metadata } from 'next';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import { buildLeaderboardFaqJsonLd, encodeJsonLd } from '@/lib/seo/leaderboardJsonLd';
import { GamePageSeoContent } from '@/components/seo/GamePageSeoContent';
import LeaderboardPageClient from './PageClientNoSsr';
import { EsScrabbleCrossLink } from '@/components/seo/EsScrabbleCrossLink';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'leaderboard', path: '/leaderboard', locale });
}

const seoContent: Record<string, {
  title: string;
  description: string;
  features: string[];
  faq: { question: string; answer: string }[];
}> = {
  en: {
    title: 'Word Game Leaderboard — Monthly Season & All-Time Rankings',
    description:
      'Live word game leaderboard with the current monthly season, all-time rankings, and past seasons. Real-time multiplayer across Classic, Blast, Word Hunt, and Daily Challenge. No signup — browser play.',
    features: [
      'Real-time multiplayer in Classic, Blast, Word Hunt, and Daily Challenge modes',
      'Play against opponents in six languages: English, Hebrew, Spanish, Swedish, Japanese, Russian',
      'Daily shared puzzles — same board for all players, scores compared globally',
      'Combos and bonus tiles that reward quick finds and long words',
      'Browser-based — no signup and no download',
    ],
    faq: [
      {
        question: 'What are the best competitive word games with global leaderboards?',
        answer:
          'It depends on how you like to compete. LexiClash, our game, has a monthly season ranking and an all-time ranking across Classic, Blast, Word Hunt, and Daily Challenge, and it runs in the browser. Boggle With Friends is an app with live tournaments and daily and weekly challenges. Words With Friends is a crossword-style board game you play with friends.',
      },
      {
        question: 'What are the best word games of 2026?',
        answer:
          'There is no single best one. For one puzzle a day, try Wordle. For a crossword-style board with friends, try Words With Friends. For live rounds on a shared grid with a monthly and an all-time leaderboard, try LexiClash, which is free in the browser and comes in 6 languages.',
      },
      {
        question: 'What can I play free in the browser on LexiClash?',
        answer:
          `Real-time multiplayer rooms for 2-${MAX_PLAYERS_PER_ROOM} players, daily puzzles where everyone gets the same board, and solo modes. All of it is free with ads, needs no install, and works in 6 languages. An account is only needed for the season and all-time boards.`,
      },
      {
        question: 'How is the leaderboard score calculated?',
        answer:
          'Leaderboard rankings are based on your total score across games. Points come from word length, combo bonuses, and bonus tiles. The current season ranking covers the month; the all-time ranking never resets.',
      },
      {
        question: 'Can I see past seasons and all-time rankings?',
        answer:
          'Yes — use the tabs at the top of the leaderboard to switch between the current season, all-time, and past seasons. Rankings are based on your total score across games, with no per-mode filters.',
      },
      {
        question: 'How often does the leaderboard update?',
        answer:
          'The leaderboard updates in real time as games finish. Your position reflects your most recent score within seconds of completing a match.',
      },
    ],
  },
  he: {
    title: 'טבלת המובילים של LexiClash — דירוגים עולמיים ושחקנים מובילים',
    description:
      'הדירוג העולמי של LexiClash: עונה חודשית וטבלת כל הזמנים. LexiClash מציע מולטיפלייר בזמן אמת בשש שפות — ללא הרשמה, ישירות מהדפדפן.',
    features: [
      'מולטיפלייר בזמן אמת — קלאסי, בלאסט, ציד מילים ואתגר יומי',
      'תמיכה בשש שפות: עברית, אנגלית, ספרדית, שוודית, יפנית ורוסית',
      'לוחות יומיים משותפים — ניקוד מושווה עם שחקנים ברחבי העולם',
    ],
    faq: [
      {
        question: 'איך מחושב הניקוד בטבלת המובילים?',
        answer: 'הדירוג מבוסס על הניקוד הכולל שלכם במשחקים. נקודות מגיעות מאורך מילים, בונוסי קומבו ואריחי בונוס.',
      },
      {
        question: 'כמה פעמים הטבלה מתעדכנת?',
        answer: 'הטבלה מתעדכנת בזמן אמת כאשר משחקים מסתיימים.',
      },
    ],
  },
  sv: {
    title: 'LexiClash Topplista — Globala Rankningar & Toppspelare',
    description:
      'LexiClash globala topplista: månadens säsong och alla tiders ranking. LexiClash erbjuder realtidsmultiplayer i sex språk — inget konto krävs, direkt i webbläsaren.',
    features: [
      'Realtidsmultiplayer — Klassiskt, Blast, Word Hunt och Daglig Utmaning',
      'Stöd för sex språk: engelska, hebreiska, spanska, svenska, japanska och ryska',
      'Dagliga delade bräden — alla spelar samma pussel, poäng jämförs globalt',
    ],
    faq: [
      {
        question: 'Hur beräknas topplistan?',
        answer: 'Rankningar baseras på din totala poäng. Poäng kommer från ordlängd, kombobonusar och bonusplattor.',
      },
    ],
  },
  ja: {
    title: 'LexiClash リーダーボード — グローバルランキング＆トッププレイヤー',
    description:
      'LexiClashの世界ランキング。月間シーズンと歴代の順位を見られます。LexiClashは6言語でのリアルタイム対戦を提供。登録不要、ブラウザで即プレイ。',
    features: [
      'リアルタイム対戦 — クラシック、ブラスト、ワードハント、デイリーチャレンジ',
      '6言語対応：英語、ヘブライ語、スペイン語、スウェーデン語、日本語、ロシア語',
      '毎日の共有ボード — 全プレイヤーが同じパズルでスコアを世界比較',
    ],
    faq: [
      {
        question: 'リーダーボードのスコアはどう計算されますか？',
        answer: 'ランキングはゲーム全体の合計スコアに基づきます。ポイントは単語の長さ、コンボボーナス、ボーナスタイルから得られます。',
      },
    ],
  },
  es: {
    title: 'Tabla de Clasificación LexiClash — Rankings Globales y Mejores Jugadores',
    description:
      'La clasificación mundial de LexiClash: la temporada del mes y la de todos los tiempos. LexiClash ofrece multijugador en tiempo real en seis idiomas. Sin registro, directo desde el navegador.',
    features: [
      'Multijugador en tiempo real — Clásico, Blast, Word Hunt y Desafío Diario',
      'Juega en seis idiomas: inglés, hebreo, español, sueco, japonés o ruso',
      'Tableros diarios compartidos — puntuaciones comparadas globalmente',
      'Sin registro, sin descarga — juega de inmediato desde el navegador',
    ],
    faq: [
      {
        question: '¿Cómo se calcula la puntuación de la tabla?',
        answer: 'Los rankings se basan en tu puntuación total en los juegos. Los puntos provienen de la longitud de las palabras, bonos de combo y fichas de bonificación.',
      },
      {
        question: '¿Con qué frecuencia se actualiza la tabla?',
        answer: 'La tabla se actualiza en tiempo real cuando los juegos terminan.',
      },
    ],
  },
};

const SITE_URL = 'https://www.lexiclash.live';

export default async function LeaderboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const content = seoContent[locale] ?? seoContent.en;
  const faqJsonLd = buildLeaderboardFaqJsonLd(locale, content.faq);
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/${locale}` },
      { '@type': 'ListItem', position: 2, name: 'Leaderboard', item: `${SITE_URL}/${locale}/leaderboard` },
    ],
  };
  return (
    <>
      <LeaderboardPageClient />
      {/* PageClient (the h1 + live rankings) is ssr:false — Googlebot's initial
          HTML otherwise has zero page content. This renders the same authored
          title/description/features/faq visibly so the SSR response isn't just
          nav+footer chrome. Collapsible: players came to see rankings, not read
          copy (matches /daily, /multiplayer pattern). */}
      <GamePageSeoContent
        title={content.title}
        description={content.description}
        features={content.features}
        faq={content.faq}
        collapsible
      />
      <EsScrabbleCrossLink locale={locale} anchorVariant="query" queryAnchor />
      <script type="application/ld+json">{encodeJsonLd(breadcrumbJsonLd)}</script>
      {faqJsonLd && (
        <script type="application/ld+json">{encodeJsonLd(faqJsonLd)}</script>
      )}
    </>
  );
}
