import type { Metadata } from 'next';
import Link from 'next/link';
import { CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Prose, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';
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
  const pageUrl = `${BASE_URL}/en/lexiclash-vs-popple`;

  return {
    title: 'LexiClash vs Popple — Which Grid Word Game Wins? | LexiClash',
    description: 'LexiClash vs Popple compared: both are live word games on a letter grid. One has attacks, the other has bigger rooms, six languages and a solo adventure. See which fits you.',
    keywords: 'lexiclash vs popple, popple alternative, real-time multiplayer word game, grid word puzzle, word games like popple, free multiplayer word game, best word game 2026, popple vs lexiclash',
    openGraph: {
      title: 'LexiClash vs Popple — Which Word Game Wins in 2026?',
      description: 'Two live word games on a letter grid. Compare multiplayer, modes, languages and price.',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Popple Comparison' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'LexiClash vs Popple — Which Is Better?',
      description: 'Two live word games on a letter grid. Full comparison inside.',
      images: [`${BASE_URL}/og-image-en.webp`],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        'x-default': `${BASE_URL}/en/lexiclash-vs-popple`,
        en: `${BASE_URL}/en/lexiclash-vs-popple`,
      },
    },
    robots: { index: isEnglish, follow: true },
  };
}

// Static FAQ data — all values are hardcoded string literals, safe for JSON-LD serialization
const faqs = [
  {
    q: 'How is LexiClash different from Popple?',
    a: 'They start from the same idea: trace words through neighbouring letters on a grid before time runs out. In Popple the grid is 4×4 to 6×6, fast finds build a combo multiplier, and you can hit opponents with attacks (fog, tornado, freeze, mirror). LexiClash multiplayer uses 5×5 to 7×7 grids and has no attacks. It also has other kinds of games around it, such as an adventure and daily word puzzles.',
  },
  {
    q: 'Does LexiClash have attack systems like Popple?',
    a: 'No. Popple lets you send fog, tornado, freeze or mirror effects at the other players. In LexiClash nobody can touch your board. You win by finding more and longer words than everyone else.',
  },
  {
    q: 'Can you play LexiClash on mobile?',
    a: 'Yes. Both run in the browser on phones, tablets and computers, with nothing to install. LexiClash also has an Android app and a TV mode for showing a room on a big screen.',
  },
  {
    q: 'What about game modes and solo play?',
    a: 'Popple has three: unlimited solo practice, a daily challenge with a leaderboard for each grid size, and multiplayer. LexiClash has multiplayer with friends or through matchmaking, an adventure with 70 levels and boss fights, four brain-training drills, daily challenges with leaderboards, and solo classic games. If you want one game with attacks, pick Popple. If you like switching between kinds of word games, pick LexiClash.',
  },
  {
    q: 'Is LexiClash free like Popple?',
    a: 'Yes. LexiClash is free and paid for by ads, which can show on menus and results screens or between games, not during a multiplayer round. Popple calls itself completely free to play in the browser, and its shop takes gems you earn for avatar frames and streak freezes.',
  },
  {
    q: 'What about languages and accessibility?',
    a: 'LexiClash: 6 languages (English, Hebrew with full RTL support, Swedish, Japanese, Spanish, Russian), with high-contrast and larger-text settings. Popple checks words against an English word list of 172,727 words. If you want to play in Hebrew or another of those languages, pick LexiClash. It also respects the reduced-motion setting on your device.',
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

export default async function LexiClashVsPopplePage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/multiplayer`, label: 'Try LexiClash Free' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd }}
      />

      <LandingHero
        eyebrow="LexiClash vs Popple"
        title="LexiClash vs Popple — Grid Swipe vs Letter Hunt"
        lead="Both are real-time competitive multiplayer word games. In both, you trace words on a letter grid against the clock."
        actions={
          <>
            <LandingButton href={`/${locale}/multiplayer`}>Try LexiClash Free</LandingButton>
            <LandingButton href={`/${locale}/adventure`} variant="secondary">Adventure Mode</LandingButton>
          </>
        }
        art={LANDING_ART.duel('Two LexiClash mascots facing off in a word duel')}
        artTone="cyan"
        more={
          <p>
            The big difference is what happens between players. In Popple you can attack opponents with fog, tornado, freeze, and mirror effects. In LexiClash everyone races on the same board and nobody can interfere. We make LexiClash. What we say about Popple comes from its own site, checked January 1, 2027.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/brain`, label: 'Brain Drills' }]} />
      </LandingHero>

      <Section title="Side by Side">
        <CompareTable
          columns={['Feature', 'LexiClash', 'Popple']}
          rows={[
            ['Game type', 'Words on a letter grid, everyone at once', 'Words on a letter grid, everyone at once'],
            ['Input', 'Swipe, drag or keyboard', 'Swipe or drag'],
            ['Grid sizes', '5×5, 6×6 or 7×7 in multiplayer', '4×4, 5×5 or 6×6'],
            ['Attack system', 'No', 'Yes (fog, tornado, freeze, mirror)'],
            ['Game modes', 'Multiplayer, daily puzzles, adventure, Blast, drills', 'Practice, daily challenge, multiplayer'],
            ['Multiplayer', `Real-time, 2-${MAX_PLAYERS_PER_ROOM} players`, 'Real-time, up to 10 players'],
            ['Solo gameplay', 'Adventure, drills, daily puzzles', 'Unlimited practice, daily challenge'],
            ['Languages', '6 (EN, HE, SV, JA, ES, RU)', 'English word list'],
            ['RTL support', 'Yes (Hebrew)', 'No'],
            ['Platforms', 'Web + Android app', 'Web'],
            ['No download needed', 'Yes', 'Yes'],
            ['Free to play', 'Yes, with ads', 'Yes, with a gem shop'],
            ['Accessibility settings', 'Reduced motion, high contrast, larger text', 'Not checked'],
          ]}
        />
      </Section>

      <Section title="What LexiClash Does That Popple Doesn't">
        <TileGrid
          variant="paper"
          items={[
            { title: 'Adventure Campaign', body: '70 levels across 10 worlds. Every word you spell is a hit, and each world ends in a boss battle.' },
            { title: 'Brain Training Drills', body: 'Four short drills, such as Memory Hunt and Combo Master, for practicing one skill at a time.' },
            { title: 'Multilingual & RTL', body: 'English, Hebrew (full RTL), Swedish, Japanese, Spanish, Russian. Each language has its own dictionary, and Hebrew is laid out right to left.' },
            { title: 'More Kinds of Games', body: 'Connections, a Wordle-style daily, Blast and party games. All of them are about words, and each plays differently.' },
            { title: 'Bigger Rooms', body: 'One LexiClash room holds up to 50 players, so a whole party can join from one link. A Popple game takes up to ten.' },
            { title: 'Ranked Matches', body: 'Play ranked games with an ELO-style rating, then check the monthly season or the all-time leaderboard.' },
          ]}
        />
      </Section>

      <Section title="The Gameplay Difference: Swipe vs Hunt">
        <TileGrid
          columns={2}
          items={[
            {
              tone: 'cyan',
              title: 'Popple (Swipe Model)',
              body: "You get a grid (4×4 to 6×6). Your job: swipe words with your finger, find them quickly to build a combo multiplier, and send attacks that briefly scramble the other players' view: fog, tornado, freeze or mirror. Bigger grids ask for longer words, at least four letters on 5×5 and five on 6×6. You have to watch the board and the other players at once.",
            },
            {
              tone: 'pink',
              title: 'LexiClash (Hunt Model)',
              body: "You get a grid of random letters. Your job: find as many words as possible by tapping or swiping to connect adjacent letters. No limit on how many you can make. The host sets the grid size, the timer and the shortest word that counts, from two to four letters. Anyone can find something, but finding everything (and finding it fast) takes practice.",
            },
          ]}
        />
      </Section>

      <Section title="What Popple Does Well">
        <Prose paper>
          <p>
            Attacks give Popple a layer of choices that LexiClash doesn&apos;t have. Do you send fog now, or keep it for the last seconds? Do you chase the combo or look for one long word? It also lets you practice alone for as long as you like, with your own grid size and timer, and it explains its rules clearly in a set of guides. If you want to mess with your friends&apos; boards, play Popple.
          </p>
        </Prose>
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
            { href: `/${locale}/lexiclash-vs-puzzly-words`, title: 'LexiClash vs Puzzly Words', body: 'Grid vs Rack gameplay' },
          ]}
        />
      </Section>

      <CtaBand
        tone="pink"
        title="So Which One?"
        body={
          <div className="flex flex-col gap-3">
            <p>
              If attacks sound like fun (fog, tornado, freeze, mirror), play Popple. You get a word grid, combos and a way to get in your friends&apos; way.
            </p>
            <p>
              If you want a bigger room, another language, or something different to play alone, pick LexiClash. It has an adventure, brain drills, daily challenges, party games and six languages.
            </p>
            <p>
              Both are free and open in a browser without an account, so try a round of each with the same friends.
            </p>
          </div>
        }
        actions={<LandingButton href={`/${locale}/multiplayer`}>Play LexiClash Now — Free, No Download</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
