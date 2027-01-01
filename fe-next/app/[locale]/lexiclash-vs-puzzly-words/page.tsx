import type { Metadata } from 'next';
import { ComparisonLanding } from '@/components/landing/comparison/ComparisonLanding';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  // Body is English-only. Canonical always points to /en/ to avoid cross-locale duplicate-content flags.
  const pageUrl = `${BASE_URL}/en/lexiclash-vs-puzzly-words`;

  return {
    title: 'LexiClash vs Puzzly Words — Which Real-Time Word Game Wins? | LexiClash',
    description: 'LexiClash vs Puzzly Words compared: words on a shared letter grid, or three words from a pile of letters. Players, round length, languages and price, side by side.',
    keywords: 'lexiclash vs puzzly words, puzzly words alternative, real-time multiplayer word game, word games like puzzly, simultaneous word game, free multiplayer word game, best word game 2026, puzzly words vs lexiclash',
    openGraph: {
      title: 'LexiClash vs Puzzly Words — Which Word Game Wins in 2026?',
      description: 'Many words on a grid, or three from a pile of letters? Compare gameplay, players, languages and price.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Puzzly Words Comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Puzzly Words — Which Is Better?',
      description: 'Live multiplayer, grid or letter pile, six languages. Full comparison inside.',
      images: [`${BASE_URL}/og-image-en.webp`],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        'x-default': `${BASE_URL}/en/lexiclash-vs-puzzly-words`,
        en: `${BASE_URL}/en/lexiclash-vs-puzzly-words`,
      },
    },
    robots: { index: isEnglish, follow: true },
  };
}

// Static FAQ data — all values are hardcoded string literals, safe for JSON-LD serialization
const faqs = [
  {
    q: 'How is LexiClash different from Puzzly Words?',
    a: 'Puzzly Words is a real-time, simultaneous multiplayer game where you and three opponents build up to three words from the same pile of letters in 60 seconds. Rare letters and bonus tiles score more. LexiClash is grid-based letter finding: you race to connect adjacent letters on a shared board, with no limit on words per round. Both are live and against the clock, but one is about the best few words and the other is about finding many.',
  },
  {
    q: 'Can you play LexiClash solo?',
    a: 'Yes, extensively. Besides multiplayer, LexiClash has an adventure mode with 70 levels and boss fights, four brain-training drills, daily challenges with a global leaderboard, and solo classic games. Puzzly Words has a solo practice mode for warming up.',
  },
  {
    q: 'Does LexiClash work on mobile?',
    a: 'Yes. LexiClash runs in your phone\'s browser and has an Android app. Puzzly Words runs in the browser too, and has iOS and Android apps that share one account. You can play either one without downloading anything.',
  },
  {
    q: 'Which game is faster?',
    a: 'Puzzly Words: 60 seconds per round. LexiClash: 60-180 seconds depending on the mode. Both are quick and intense. A Puzzly Words match is four rounds and takes four to five minutes. In LexiClash the host picks the length of each round and how many to play.',
  },
  {
    q: 'Is there a single-player experience?',
    a: 'Both have one. In Puzzly Words it is practice for the live matches, which are the heart of the game. In LexiClash you can play alone for weeks: the adventure, the daily puzzles and the drills don\'t need an opponent. If you mostly want short matches against three other people, Puzzly Words is the more focused pick.',
  },
  {
    q: 'What about languages and accessibility?',
    a: 'LexiClash: 6 languages (English, Hebrew with RTL support, Swedish, Japanese, Spanish, Russian), with reduced-motion, high-contrast and larger-text settings. The Puzzly Words site and store pages describe the game in English, so check there if you need another language.',
  },
];

// Static JSON-LD for FAQ rich results — hardcoded content only, no user input
const faqJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
});

export default async function LexiClashVsPuzzlyWordsPage({ params }: PageProps) {
  const { locale } = await params;

  const h1 = 'LexiClash vs Puzzly Words — Racing for Words';
  const intro = [
    'Both are real-time multiplayer word games. Both are quick, and everyone plays at the same time. But they play very differently. Puzzly Words hands you a pile of letters and asks for three high-scoring words in 60 seconds. LexiClash drops you on a grid where you connect adjacent letters and find as many words as you can. We make LexiClash. What we say about Puzzly Words comes from its own site and app-store pages, checked January 1, 2027.',
  ];

  const quickCtas = [
    { href: `/${locale}/multiplayer`, label: 'Try LexiClash Free', variant: 'lime' as const },
    { href: `/${locale}/adventure`, label: 'Adventure Mode', variant: 'cyan' as const },
    { href: `/${locale}/brain`, label: 'Brain Drills', variant: 'purple' as const },
  ];

  const competitorName = 'Puzzly Words';

  const comparisonRows: [string, string, string][] = [
    ['Game type', 'Grid word-finding, simultaneous', 'Word-building from a letter pile, simultaneous'],
    ['Round length', '60-180 sec (the host picks)', '60 sec, four rounds a match'],
    ['Game modes', 'Multiplayer, daily puzzles, adventure, Blast, drills', '1v3 matches, solo practice, daily tournament, friends games'],
    ['Multiplayer', `Real-time, 2-${MAX_PLAYERS_PER_ROOM} players`, 'Real-time, you against three others'],
    ['Solo gameplay', 'Adventure, drills, daily puzzles', 'Practice mode'],
    ['Languages', '6 (EN, HE, SV, JA, ES, RU)', 'English; check its store page'],
    ['Platforms', 'Web + Android', 'iOS + Android + Web'],
    ['No download needed', 'Yes', 'Yes'],
    ['Free to play', 'Yes, with ads', 'Yes, with ads and in-app purchases'],
    ['Accessibility settings', 'Reduced motion, high contrast, larger text', 'Not checked'],
    ['Daily challenges', 'Yes + leaderboard', 'Daily tournament + leaderboard'],
    ['Account required', 'No', 'Not to try a round'],
  ];

  const featuresTitle = 'What LexiClash Does That Puzzly Words Doesn\'t';
  const features = [
    { title: 'Adventure Campaign', desc: '70 levels across 10 worlds. Every word you spell is a hit, and each world ends in a boss battle.' },
    { title: 'Brain Training Drills', desc: 'Four short drills, such as Memory Hunt and Combo Master, for practicing one skill at a time.' },
    { title: 'Multilingual & RTL', desc: 'English, Hebrew (full RTL), Swedish, Japanese, Spanish, Russian. Each language has its own dictionary, and Hebrew is laid out right to left.' },
    { title: 'More Kinds of Games', desc: 'Connections, a Wordle-style daily, Blast and party games. All of them are about words, and each plays differently.' },
    { title: 'Two Daily Puzzles', desc: 'Word Hunt and Word Wheel, each with its own daily leaderboard. Puzzly Words has a daily tournament instead.' },
    { title: 'Bigger Rooms', desc: 'A LexiClash room holds up to 50 players, so a whole party can join from one link. A Puzzly Words match is for four.' },
  ];

  const gameplaySection = {
    title: 'The Gameplay Difference: Grid vs Rack',
    subsections: [
      {
        game: 'Puzzly Words (Rack Model)',
        description: 'You get a pile of letters. Your job: drag them into up to three words in 60 seconds. Rare letters and bonus tiles are worth more, and three power-ups can add a letter, add 10 seconds or check a word before you commit. With so few words to make, you have to decide which ones are worth it.',
        accent: 'cyan' as const,
      },
      {
        game: 'LexiClash (Grid Model)',
        description: 'You get a grid of random letters (like Boggle). Your job: find as many words as possible by connecting adjacent letters. No limit on how many you can make. It rewards quick scanning and spotting patterns. Anyone can find something, but finding everything takes practice.',
        accent: 'pink' as const,
      },
    ],
  };

  const moreComparisons = [
    { href: `/${locale}/lexiclash-vs-wordle`, title: 'LexiClash vs Wordle', subtitle: 'Unlimited vs 1 puzzle/day' },
    { href: `/${locale}/lexiclash-vs-scrabble`, title: 'LexiClash vs Scrabble GO', subtitle: 'Live rounds, no pay-to-win' },
    { href: `/${locale}/best-online-word-games`, title: 'Best Word Games 2026', subtitle: 'Complete comparison guide' },
  ];

  const finalCta = {
    title: 'So Which One?',
    body: [
      'If you like squeezing the most points out of a few letters, play Puzzly Words. A match is short, and it has been online since 2014.',
      'If you would rather hunt for many words on a grid, or play with more than three other people, pick LexiClash. It also has an adventure, brain training, daily challenges and six languages.',
      'Both are free to start and run in the browser, so try a round of each.',
    ],
    href: `/${locale}/multiplayer`,
    label: 'Play LexiClash Now — Free, No Download',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd }}
      />
      <ComparisonLanding
        locale={locale}
        showBackLink={true}
        h1={h1}
        intro={intro}
        quickCtas={quickCtas}
        competitorName={competitorName}
        comparisonRows={comparisonRows}
        featuresTitle={featuresTitle}
        features={features}
        featuresStyle="positive"
        gameplaySection={gameplaySection}
        faqs={faqs}
        moreComparisons={moreComparisons}
        finalCta={finalCta}
      />
    </>
  );
}
