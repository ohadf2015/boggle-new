import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckList, CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === 'en';
  // Body is English-only. Canonical always points to /en/ to avoid cross-locale duplicate-content flags.
  const pageUrl = `${BASE_URL}/en/lexiclash-vs-cabanagrams`;

  return {
    title: 'LexiClash vs Cabanagrams — Which Word Game Wins? | LexiClash',
    description: 'LexiClash vs Cabanagrams compared: one shared letter grid or your own tile crossword, languages, player limits and price. Both are free, with no signup.',
    keywords: 'lexiclash vs cabanagrams, cabanagrams alternative, multiplayer word game, bananagrams online, word games like cabanagrams, free multiplayer word game, best word game 2026, cabanagrams vs lexiclash',
    openGraph: {
      title: 'LexiClash vs Cabanagrams — Which Word Game Wins in 2026?',
      description: 'A shared letter grid or your own tile crossword? Compare gameplay, languages, player limits and price.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Cabanagrams Comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Cabanagrams — Which Is Better?',
      description: 'A shared letter grid or your own tile crossword? Full comparison inside.',
      images: [`${BASE_URL}/og-image-en.webp`],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        'x-default': `${BASE_URL}/en/lexiclash-vs-cabanagrams`,
        en: `${BASE_URL}/en/lexiclash-vs-cabanagrams`,
      },
    },
    robots: { index: isEnglish, follow: true },
  };
}

// Static FAQ data — all values are hardcoded string literals, safe for JSON-LD serialization
const faqs = [
  {
    q: 'How is LexiClash different from Cabanagrams?',
    a: 'Cabanagrams, now called Cabana Cross, is a tile game in the style of Bananagrams: you race to build a personal grid of connected tiles. LexiClash is grid-based letter finding: you race to find words by connecting adjacent letters on a shared board. Both are quick and need no setup, but the puzzle is different. Cabanagrams keeps to one idea and does it well. LexiClash adds other modes, such as daily puzzles and an adventure.',
  },
  {
    q: 'Does LexiClash work on mobile?',
    a: 'Yes. Both run in your phone browser with nothing to install. LexiClash also has an Android app if you prefer one.',
  },
  {
    q: 'Can you play solo in both games?',
    a: 'Yes. Cabanagrams has a Solo challenge against the clock, a daily puzzle, and games against 1 to 3 bots at three difficulty levels. LexiClash has an adventure mode with 70 levels, four brain-training drills, daily challenges and solo classic games. For a quick tile race alone, Cabanagrams is the simpler choice. For more kinds of solo play, try LexiClash.',
  },
  {
    q: 'What about languages and accessibility?',
    a: 'LexiClash: 6 languages (English, Hebrew with RTL support, Swedish, Japanese, Spanish, Russian), with reduced-motion, high-contrast and larger-text settings. Cabanagrams: 11 European languages, including French, German, Polish and Ukrainian. Both cover English, Spanish and Swedish. Only LexiClash of the two has Hebrew, Japanese and Russian.',
  },
  {
    q: 'How is progression different?',
    a: 'Cabanagrams has leaderboards and achievements, and a free account keeps your stats and best times. LexiClash has a ranked ladder, daily leaderboards, achievements and an adventure campaign with tile skins to unlock. Both let you drop in for one game and leave.',
  },
  {
    q: 'What about the business model?',
    a: 'Cabanagrams is free, and its maker lists it as having no ads. There is a Buy Me a Coffee link if you want to chip in. LexiClash is free with ads on menus, articles and results screens and between games. They never interrupt a multiplayer round, and you can also choose to watch a video for a reward.',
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

export default async function LexiClashVsCabanagramsPage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/multiplayer`, label: 'Try LexiClash Free' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd }}
      />

      <LandingHero
        eyebrow="LexiClash vs Cabanagrams"
        title="LexiClash vs Cabanagrams — Which Word Game Wins?"
        lead="Both are free word games you can play without signing up. Find or build words fast, and race other players."
        actions={
          <>
            <LandingButton href={`/${locale}/multiplayer`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/adventure`} variant="secondary">Adventure Mode</LandingButton>
          </>
        }
        art={LANDING_ART.duel('Two LexiClash mascots facing off in a word duel')}
        artTone="yellow"
        more={
          <p>
            But they diverge from there. Cabanagrams, which now goes by the name Cabana Cross, is a tile race where you build your own crossword, in 11 languages. In LexiClash everyone searches one shared board, and there are daily puzzles and an adventure besides. We make LexiClash. What we say about Cabanagrams comes from its own site, checked January 1, 2027.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/brain`, label: 'Brain Drills' }]} />
      </LandingHero>

      <Section title="Side by Side">
        <CompareTable
          columns={['Feature', 'LexiClash', 'Cabanagrams']}
          rows={[
            ['Game mechanic', 'Shared grid, connect letters', 'Personal grid, build words'],
            ['Game modes', 'Multiplayer, daily puzzles, adventure, Blast, drills', 'Solo challenge, vs bots, multiplayer, daily puzzle'],
            ['Solo vs AI', 'Yes, plus a 70-level adventure', 'Yes, 1 to 3 bots, 3 difficulty levels'],
            ['Multiplayer', `Real-time, 2-${MAX_PLAYERS_PER_ROOM} players`, 'Real-time, up to 8 players'],
            ['Languages', '6 (EN, HE, SV, JA, ES, RU)', '11 (European languages)'],
            ['RTL support', 'Yes (Hebrew)', 'No'],
            ['Platforms', 'Web + Android app', 'Web'],
            ['No download needed', 'Yes (browser only)', 'Yes (browser only)'],
            ['Free to play', 'Yes', 'Yes'],
            ['Paid for by', 'Ads, not during a multiplayer round', 'Donations (Buy Me a Coffee)'],
            ['Progression system', 'Ranked ladder, achievements', 'Leaderboards, achievements'],
            ['Daily challenges', 'Yes, with leaderboards', 'Yes, a daily puzzle'],
            ['Adventure/Story', 'Yes (70 levels, boss fights)', 'Not listed'],
            ['Accessibility', 'Reduced motion, high contrast, larger text', 'Not checked'],
          ]}
        />
      </Section>

      <Section title="What LexiClash Offers That Cabanagrams Doesn't">
        <TileGrid
          variant="paper"
          items={[
            { title: 'Adventure Campaign', body: '70 levels in 10 worlds. Every word you spell is a hit, and each world ends in a boss battle.' },
            { title: 'Brain Training Drills', body: 'Four short drills, such as Memory Hunt and Combo Master, for when you want to practice one skill alone.' },
            { title: 'More Ways to Play', body: 'Connections, a Wordle-style daily, Blast, party games and ranked matches. All of them are about words, and each plays differently.' },
            { title: 'Native Android App', body: 'Play from your home screen if you like apps. Cabanagrams runs in the browser, and so does LexiClash on any other device.' },
            { title: 'Ranked Competitive Play', body: 'Ranked matches with an ELO-style rating, a monthly season and an all-time leaderboard.' },
            { title: 'Hebrew, Japanese and Russian', body: 'Three languages that are not on the Cabanagrams list. Hebrew is laid out right to left across the whole game.' },
          ]}
        />
      </Section>

      <Section title="The Gameplay Difference: Shared Grid vs Personal Grid">
        <TileGrid
          columns={2}
          items={[
            {
              tone: 'cyan',
              title: 'Cabanagrams (Personal Grid)',
              body: "You each get your own grid of random tiles. Your job: rearrange them into a connected, valid word grid as fast as possible. Use every tile and everyone draws one more. Stuck on a letter? Swap it for three new ones. The first good grid wins once the pool has nearly run out.",
            },
            {
              tone: 'pink',
              title: 'LexiClash (Shared Grid)',
              body: "Everyone sees the same grid of random letters (like Boggle). Your job: find as many words as possible by connecting adjacent letters. There is no limit on words per round, so it rewards quick scanning and spotting patterns. You never rearrange anything.",
            },
          ]}
        />
      </Section>

      <Section title="Why Choose Each Game">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="font-neo-display text-xl font-bold text-neo-cyan">Choose Cabanagrams If You Want:</h3>
            <CheckList
              items={[
                'A Bananagrams-style tile race in your browser',
                'One focused idea, done well',
                '11 language options for global play',
                'No ads, paid for by donations',
                'Quick, casual sessions with friends',
              ]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-neo-display text-xl font-bold text-neo-lime">Choose LexiClash If You Want:</h3>
            <CheckList
              items={[
                'Several kinds of word game in one place',
                'Adventure campaign + brain training',
                'An Android app as well as the browser',
                'Ranked competitive play with progression',
                'Hebrew, Japanese or Russian',
                'Rooms of up to 50 players',
              ]}
            />
          </div>
        </div>
      </Section>

      <Section title="Frequently Asked Questions">
        <FaqList items={faqs} />
      </Section>

      <Section title="More Comparisons">
        <TileGrid
          variant="paper"
          items={[
            { href: `/${locale}/lexiclash-vs-wordle`, title: 'LexiClash vs Wordle', body: 'Unlimited vs 1 puzzle/day' },
            { href: `/${locale}/lexiclash-vs-scrabble`, title: 'LexiClash vs Scrabble GO', body: 'Live rounds, no pay-to-win' },
            { href: `/${locale}/best-online-word-games`, title: 'Best Word Games 2026', body: 'Complete comparison guide' },
          ]}
        />
      </Section>

      <CtaBand
        tone="pink"
        title="So Which One?"
        body={
          <div className="flex flex-col gap-3">
            <p>
              If you love building your own grid out of tiles, pick Cabanagrams. It is free, it runs in the browser, and it covers 11 languages.
            </p>
            <p>
              If you would rather hunt for words on one shared board, with a bigger group, pick LexiClash. You also get daily puzzles, an adventure, brain drills and ranked matches for the days you play alone.
            </p>
            <p>
              Both are free and need no account, so you can try a round of each and see which one you go back to.
            </p>
          </div>
        }
        actions={<LandingButton href={`/${locale}/multiplayer`}>Play LexiClash Now — Free, No Download</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
