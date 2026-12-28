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
      'Play Word Blast free online — a fast word game where back-to-back words build a combo multiplier up to 5x and special tiles blast rows, columns and 3x3 zones. No download, no signup. Survive the waves and chase a high score.',
    keywords:
      'word blast game, fast word game online, word game with combos, tile blast word game, arcade word game free, word game no download, combo word game, timed word game',
    openGraph: {
      title: 'Word Blast — Combos, Chain Reactions, High Scores | LexiClash',
      description:
        'Back-to-back words build your multiplier; fire, ice, bomb and lightning tiles blow up the board. Free, instant, no download.',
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
      description: 'Chain words, grow the multiplier, blast the board. Free online, no download.',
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
    a: 'Word Blast is LexiClash’s fast-paced arcade word mode. You spell words on a letter board to clear tiles before the waves overwhelm you. Submitting words back-to-back builds a combo level that multiplies your score, and special effect tiles trigger chain reactions that blast whole rows, columns and zones.',
  },
  {
    q: 'How does the combo multiplier work?',
    a: 'Every word submitted inside the combo window raises your combo level, scaling your score multiplier from 1x up to 5x and beyond at level 8. The window starts at a comfortable 3 seconds and shrinks toward 1 second at high levels — keeping the chain alive is the whole game.',
  },
  {
    q: 'What do the special tiles do?',
    a: 'Effect tiles do something dramatic when used in a word: fire wipes a full row, ice freezes neighbouring tiles in place, bomb detonates a 3x3 zone, and lightning clears an entire column. Use two effect tiles in one word and both trigger — controlled chaos.',
  },
  {
    q: 'Is Word Blast free to play with no download?',
    a: 'Yes. Word Blast runs instantly in your browser — no download, no signup, no app store. Open the page, tap Play, and the first wave starts.',
  },
  {
    q: 'What happens when I run out of moves?',
    a: 'You get a small stock of lives per run. When a wave beats you, you can revive and keep the run going; when your lives are gone, the run ends and your score is banked. Then you try to beat it.',
  },
  {
    q: 'Any tips for a high score?',
    a: 'Protect the combo above all: a short 3-letter word at combo level 5 outscores a fancy 6-letter word at level 1. Use short words as combo glue while you scan for long ones, and save hints for high combo levels where they preserve a big multiplier.',
  },
];

const tiles = [
  { name: 'Fire', desc: 'Wipes the entire row it sits on.', tone: 'orange' as LandingTone },
  { name: 'Bomb', desc: 'Detonates a 3x3 zone around the tile.', tone: 'pink' as LandingTone },
  { name: 'Lightning', desc: 'Clears the full column in one strike.', tone: 'cyan' as LandingTone },
  { name: 'Ice', desc: 'Freezes neighbouring tiles in place.', tone: 'lime' as LandingTone },
];

const steps = [
  { n: '1', title: 'Open Word Blast', text: 'Tap Play — it loads instantly in your browser. No download, no signup.' },
  { n: '2', title: 'Spell fast', text: 'Connect letters to form words and clear tiles. Each word inside the window raises your combo level.' },
  { n: '3', title: 'Blast & survive', text: 'Trigger effect tiles for chain reactions, survive the waves, and bank a high score.' },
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
      'A free fast-paced arcade word game: chain words to grow a combo multiplier and trigger fire, ice, bomb and lightning tiles that blast the board.',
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
        lead="A free fast-paced word game where every back-to-back word raises your score multiplier and special tiles set off chain reactions. Play instantly — no download, no signup."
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
        <p className="text-xs font-bold uppercase tracking-wide text-neo-white/70">★ No download · Play in 5s · Free to play · 5x combos · Chain reactions · Beat the waves</p>
      </LandingHero>

      <Section title="How Word Blast works">
        <Prose>
          <p>
            Waves of letter tiles fill the board. You clear them by spelling words —
            the longer the word, the bigger the base score. But the real points live in
            the <strong>combo meter</strong>: every word submitted inside the shrinking
            combo window raises your level, scaling the multiplier from 1x to 5x and
            beyond. The window starts at 3 seconds and tightens toward 1 second at high
            levels, so the top of the leaderboard belongs to players who keep the chain
            alive with quick, short words while hunting the long ones.
          </p>
        </Prose>
        <Steps items={steps.map((s) => ({ title: s.title, body: s.text }))} />
      </Section>

      <Section
        title="Effect tiles = chain reactions"
        intro="Special tiles appear as the waves escalate. Use one inside a word and it detonates; use two in the same word and both trigger at once."
      >
        <TileGrid columns={4} items={tiles.map((t) => ({ title: t.name, body: t.desc, tone: t.tone }))} />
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
