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
  const pageUrl = `${BASE_URL}/${locale}/lexiclash-vs-scrabble`;
  const canonicalUrl = `${BASE_URL}/en/lexiclash-vs-scrabble`;

  return {
    title: 'LexiClash vs Scrabble GO: How the Two Word Games Compare',
    description: 'Looking for a Scrabble GO alternative? Compare turn-based tiles with live word rounds: game length, players, ads, boosters and what runs in the browser.',
    keywords: 'lexiclash vs scrabble, scrabble go alternative, best scrabble alternative 2026, real-time word game, multiplayer word game',
    openGraph: {
      title: 'LexiClash vs Scrabble GO: How They Compare',
      description: 'Turn-based tiles or live rounds on a shared letter grid. What each game is good at.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Scrabble GO Comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Scrabble GO: How They Compare',
      description: 'Turn-based tiles or live rounds on a shared letter grid. What each game is good at.',
      images: [`${BASE_URL}/og-image-en.webp`],
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'x-default': `${BASE_URL}/en/lexiclash-vs-scrabble`,
        en: `${BASE_URL}/en/lexiclash-vs-scrabble`,
      },
    },
    robots: { index: isEnglish, follow: true },
  };
}

// Static FAQ data — all values are hardcoded string literals, safe for JSON-LD serialization
const faqs = [
  {
    q: 'What is a good alternative to Scrabble GO?',
    a: 'It depends on what you want to change. If you like placing tiles and thinking between turns, another turn-based game will suit you better than LexiClash. If you want short games where everyone plays at once, LexiClash is a closer fit: one letter grid, one timer, and the whole room searching for words together.',
  },
  {
    q: 'Does LexiClash have ads?',
    a: "Not in the middle of a multiplayer round. LexiClash is free and has ads, so you may see one on a menu, a results screen or between games. You can also choose to watch a video for extra coins, a hint or another try in the solo games.",
  },
  {
    q: 'Will I play against bots?',
    a: 'Sometimes. If you start a room with few or no other players, bots can join so the round is still a contest. They are marked as bots in the player list and in the results. If you would rather play only people, share the room code with friends first.',
  },
  {
    q: 'Is LexiClash pay-to-win?',
    a: 'No. Nothing you can buy wins a multiplayer round. You earn coins by playing, and they pay for avatar looks, plus hints and retries in the solo games.',
  },
  {
    q: 'How is the gameplay different?',
    a: 'Scrabble is turn-based: you place tiles on a shared board and score from letter values and bonus squares. In LexiClash everyone gets the same letter grid at the same moment and links neighbouring letters into words before the timer runs out. Scrabble rewards patience and board control. LexiClash rewards speed and spotting patterns.',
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

export default async function LexiClashVsScrabblePage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <>
      {/* Static JSON-LD for FAQ rich results — hardcoded content only, no user input */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd }}
      />

      <ComparisonLanding
        locale={locale}
        showBackLink={true}
        h1="LexiClash vs Scrabble GO: How the Two Word Games Compare"
        intro={[
          'Scrabble GO is the mobile app version of a board game people have played for more than 80 years. In the main game you take turns placing tiles, and it can stretch over hours or days while you wait for the other player. The app also has shorter timed modes, including one where you find words in a letter grid.',
          'LexiClash is a different kind of word game. A whole room gets the same grid of letters and one timer, and everyone looks for words at the same time. We make LexiClash, so read this as our view: it covers how the two games play, and who each one suits.',
        ]}
        quickCtas={[
          { href: `/${locale}/multiplayer`, label: 'Play Multiplayer', variant: 'lime' },
          { href: `/${locale}/quick-play`, label: 'Solo Practice', variant: 'cyan' },
          { href: `/${locale}/daily`, label: 'Daily Challenge', variant: 'pink' },
        ]}
        competitorName="Scrabble GO"
        comparisonRows={[
          ['How you play', 'Link letters on a shared grid', 'Place tiles on a board'],
          ['Turns', 'Everyone plays at once', 'One player at a time in the main game'],
          ['Game length', 'Rounds of about 1-3 minutes', 'Hours or days in the main game, minutes in timed modes'],
          ['Players', `Up to ${MAX_PLAYERS_PER_ROOM} in a room`, 'Mainly one against one'],
          ['Price', 'Free to play', 'Free with in-app purchases'],
          ['Ads', 'On menus, results and between games, not during a multiplayer round', 'Contains ads'],
          ['Computer opponents', 'Can fill a room, marked as bots', 'Practice mode against the computer'],
          ['Where it runs', 'In the browser, nothing to install', 'Mobile app'],
        ]}
        featuresTitle="What LexiClash Does Differently"
        features={[
          { title: 'No waiting for a turn', desc: 'Everyone searches the same grid against the same clock, so a game starts and ends in one sitting.' },
          { title: 'Room for a group', desc: `Share a code and up to ${MAX_PLAYERS_PER_ROOM} people can join from their own phones or laptops.` },
          { title: 'No boosters in a multiplayer round', desc: 'Coins buy avatar looks, plus hints and retries in the solo games. They do not win a round for you.' },
          { title: 'Ads stay out of the round', desc: 'You may see one on a menu, a results screen or between games. It will not interrupt a multiplayer round.' },
          { title: 'Opens in the browser', desc: 'Click a link and play. There is nothing to download first.' },
          { title: 'Where Scrabble is stronger', desc: 'Long-term planning, bonus squares and holding back a good tile. If that is what you love, stay with Scrabble.' },
        ]}
        faqs={faqs}
        moreComparisons={[
          { href: `/${locale}/scrabble-alternative-online#online-multiplayer`, title: 'Online Multiplayer Scrabble Alternative', subtitle: 'How a live room works, up to 50 players' },
          { href: `/${locale}/lexiclash-vs-wordle`, title: 'LexiClash vs Wordle', subtitle: 'Unlimited play vs 1 puzzle/day' },
          { href: `/${locale}/best-online-word-games`, title: 'Best Word Games 2026', subtitle: 'Complete comparison guide' },
          { href: `/${locale}/play-boggle-online-free`, title: 'Play Boggle Online Free', subtitle: 'No download, instant play' },
        ]}
        finalCta={{
          title: 'Try One Round',
          body: [
            'The quickest way to tell which game suits you is to play one round. It takes a couple of minutes and runs in your browser.',
            'If you miss planning three moves ahead, Scrabble is still a great game. If you liked the rush of finding words before everyone else, invite a friend and go again.',
          ],
          href: `/${locale}/multiplayer`,
          label: 'Play LexiClash',
        }}
      />
    </>
  );
}
