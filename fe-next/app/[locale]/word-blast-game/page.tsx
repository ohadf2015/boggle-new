import type { Metadata } from 'next';
import {
  CtaBand,
  FaqList,
  LandingButton,
  LandingHero,
  LandingPage,
  LinkPills,
  Mark,
  Prose,
  Section,
  Steps,
  TileGrid,
  type LandingTone,
} from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';

// Keyword landing for the LIVE Blast mode (its play route /blast is a
// noindexed game shell). English body → EN canonical, same convention as
// /word-craft-game. Added 2026-07-02 as part of the AdSense low-value-content
// remediation: every live mode gets one content-rich indexable surface.

const BASE_URL = 'https://www.lexiclash.live';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === 'en';
  const pageUrl = `${BASE_URL}/${locale}/word-blast-game`;
  return {
    title: 'Word Blast — Free Fast-Paced Word Game with Combos | LexiClash',
    description:
      'Play Word Blast free online — a fast word game where back-to-back words build a combo and coin, gem and bomb tiles boost your score. No download, no signup. Survive the waves and chase a high score.',
    keywords:
      'word blast game, fast word game online, word game with combos, tile blast word game, arcade word game free, word game no download, combo word game, timed word game',
    openGraph: {
      title: 'Word Blast — Combos, Chain Reactions, High Scores | LexiClash',
      description:
        'Back-to-back words build your combo; coins and gems multiply a word and bombs clear the board around them. Free, instant, no download.',
      locale: isEn ? 'en_US' : locale,
      type: 'website',
      url: pageUrl,
      siteName: 'LexiClash',
      images: [
        {
          url: `${BASE_URL}/og-image-en.webp`,
          width: 1200,
          height: 630,
          alt: 'Word Blast — Free Fast-Paced Word Game',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Word Blast — Free Fast-Paced Word Game | LexiClash',
      description: 'Chain words, grow the combo, blast the board. Free online, no download.',
      images: [`${BASE_URL}/og-image-en.webp`],
    },
    alternates: {
      // English body → consolidate ranking signal onto the EN canonical.
      canonical: isEn ? pageUrl : `${BASE_URL}/en/word-blast-game`,
      languages: {
        'x-default': `${BASE_URL}/en/word-blast-game`,
        en: `${BASE_URL}/en/word-blast-game`,
      },
    },
    robots: isEn ? { index: true, follow: true } : { index: false, follow: true },
  };
}

const faqs = [
  {
    q: 'What is Word Blast?',
    a: 'Word Blast is LexiClash’s fast-paced arcade word mode. You spell words on a letter board to clear tiles and finish each wave in a limited number of moves. Submitting words back-to-back builds a combo level that adds to your score, and coin, gem and bomb tiles make a good word worth more.',
  },
  {
    q: 'How does the combo work?',
    a: 'Every word submitted inside the combo window raises your combo level, and each level adds a bigger bonus to the words that follow. Miss the window and the combo resets.',
  },
  {
    q: 'What do the special tiles do?',
    a: 'Use one inside a word to set it off. A coin triples the word and gives a move back, a gem multiplies the word by 2 to 4, and a bomb clears a 3x3 area and can set off one more bomb.',
  },
  {
    q: 'Is Word Blast free to play with no download?',
    a: 'Yes. Word Blast runs instantly in your browser — no download, no signup, no app store. Open the page, tap Play, and the first wave starts.',
  },
  {
    q: 'What happens when I run out of moves?',
    a: 'You have three lives per run. When a wave beats you, you can use one to keep going. When they are gone, the run ends and your score is saved.',
  },
  {
    q: 'Any tips for a high score?',
    a: 'Go for length. Without special tiles, a 6-letter word is worth 100 points and a 3-letter word is worth 10, and a combo does not close that gap. Use short words to keep the combo going while you look for a long one, and put coins and gems in your longest words.',
  },
];

const tiles = [
  { name: 'Coin', desc: 'Triples the word and gives a move back.', tone: 'orange' as LandingTone },
  { name: 'Bomb', desc: 'Clears a 3x3 area around the tile.', tone: 'pink' as LandingTone },
  { name: 'Gem', desc: 'Multiplies the word by 2 to 4.', tone: 'cyan' as LandingTone },
];

const steps = [
  { n: '1', title: 'Open Word Blast', text: 'Tap Play — it loads instantly in your browser. No download, no signup.' },
  { n: '2', title: 'Spell fast', text: 'Connect letters to form words and clear tiles. Each word inside the window raises your combo level.' },
  { n: '3', title: 'Blast & survive', text: 'Use coins, gems and bombs inside words, survive the waves, and chase a high score.' },
];

export default async function WordBlastGameLandingPage({ params }: PageProps) {
  const { locale } = await params;

  const faqJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  });

  const howToJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Play Word Blast',
    description: 'Start playing Word Blast free online in three steps.',
    totalTime: 'PT1M',
    step: steps.map((s) => ({
      '@type': 'HowToStep',
      name: s.title,
      text: s.text,
      url: `${BASE_URL}/${locale}/blast`,
    })),
  });

  const gameJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: 'Word Blast',
    url: `${BASE_URL}/${locale}/word-blast-game`,
    description:
      'A free fast-paced arcade word game: chain words to grow a combo and use coin, gem and bomb tiles to boost your score.',
    genre: ['Word Game', 'Arcade', 'Puzzle'],
    gamePlatform: ['Web Browser', 'Android'],
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    playMode: ['SinglePlayer', 'MultiPlayer'],
    inLanguage: ['en', 'he', 'sv', 'ja', 'es', 'ru'],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'LexiClash', url: BASE_URL },
  });

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/blast`, label: 'Play free' }}>
      <script id="ld-wb-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <script id="ld-wb-howto" type="application/ld+json" dangerouslySetInnerHTML={{ __html: howToJsonLd }} />
      <script id="ld-wb-game" type="application/ld+json" dangerouslySetInnerHTML={{ __html: gameJsonLd }} />

      <LandingHero
        title={
          <>
            <Mark tone="orange">Word Blast</Mark> — chain words, grow the combo, blast the board
          </>
        }
        lead="A free fast-paced word game where back-to-back words build a combo and special tiles boost your score. Play instantly — no download, no signup."
        actions={
          <>
            <LandingButton href={`/${locale}/blast`}>Play free</LandingButton>
            <LandingButton href={`/${locale}/guides/blast-strategy`} variant="secondary">
              Read the strategy guide
            </LandingButton>
          </>
        }
        art={LANDING_ART.blast('A LexiClash mascot leaping out of an explosion of letter tiles')}
        artTone="orange"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-neo-white/70">★ No download · Play in 5s · Free to play · Word combos · Coins, gems and bombs · Beat the waves</p>
      </LandingHero>

      <Section title="How Word Blast works">
        <Prose>
          <p>
            Waves of letter tiles fill the board. You clear them by spelling words —
            the longer the word, the bigger the base score. On top of that runs the{' '}
            <strong>combo meter</strong>: every word submitted inside the combo window
            raises your level and adds a bonus. Long words still score the most, so use
            quick, short words to keep the combo going while you look for the next long one.
          </p>
        </Prose>
        <Steps items={steps.map((s) => ({ title: s.title, body: s.text }))} />
      </Section>

      <Section
        title="Special tiles: coins, gems and bombs"
        intro="Use one inside a word to set it off. Two in the same word both count."
      >
        <TileGrid columns={3} items={tiles.map((t) => ({ title: t.name, body: t.desc, tone: t.tone }))} />
      </Section>

      <Section title="Word Blast FAQ">
        <FaqList items={faqs} />
        <LinkPills items={[{ href: `/${locale === 'he' ? 'he' : 'en'}/blast-3d`, label: 'New: Blast 3D, a daily climb on a tower of 3D blocks' }]} />
      </Section>

      <CtaBand
        tone="orange"
        title="Beat the waves"
        actions={<LandingButton href={`/${locale}/blast`}>Start a run — it&apos;s free</LandingButton>}
        art={LANDING_ART.blast('')}
      />
    </LandingPage>
  );
}
