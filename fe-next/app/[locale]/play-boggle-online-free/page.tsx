import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { EducationIntentCta } from '@/components/education/EducationIntentCta';
import { PlayBoggleWithFriendsSection } from '@/components/seo/PlayBoggleWithFriendsSection';
import { BrandIndependenceNote } from '@/components/seo/BrandIndependenceNote';
import { ApalabradosSinDescargarLink } from '@/components/seo/ApalabradosSinDescargarLink';
import { AnagramSolverLink } from '@/components/seo/AnagramSolverLink';
import { GamesLikeBoggleLink } from '@/components/seo/GamesLikeBoggleLink';
import { DescargarScrabblePcLink } from '@/components/seo/DescargarScrabblePcLink';
import { RoundSetupSection } from './RoundSetupSection';
import { faqJsonLd, faqs, howToJsonLd, softwareAppJsonLd } from './structuredData';
import {
  CheckList,
  CompareTable,
  CtaBand,
  FaqList,
  LandingButton,
  LandingHero,
  LandingPage,
  Mark,
  Prose,
  Section,
  StatStrip,
  Steps,
  TileGrid,
} from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isTargetLocale = locale === 'en';
  const pageUrl = `${BASE_URL}/en/play-boggle-online-free`;

  return {
    title: 'Play Boggle Online Free — Multiplayer, No Signup | LexiClash',
    description: 'Play Boggle online free — 2–50 players, no signup or download needed. Solo vs bots or real-time multiplayer with friends. Start a word battle in seconds →',
    keywords: 'boggle app free, play boggle online free no download, boggle online free no download, play boggle online free, free boggle online no download, free online boggle no download, boggle game free no download, play boggle word shake free no download, play boggle online free with other players, boggle alternatives 2026, games like boggle online free, word game no download, boggle word shake free, word games online free, word making games, word hunt game online, free word game no download, word puzzle game free',
    openGraph: {
      title: 'Boggle Online Free — Play Solo or Multiplayer | LexiClash',
      description: 'Play boggle online free — no download, no signup. Real-time multiplayer with friends or solo challenge. Instant play in your browser!',
      locale: 'en_US',
      type: 'website',
      url: pageUrl,
      images: [
        {
          url: `${BASE_URL}/en/play-boggle-online-free/opengraph-image?v=2`,
          width: 1200,
          height: 630,
          alt: 'LexiClash - Play Boggle Online Free No Download',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Play Boggle Online Free - No Download | LexiClash',
      description: 'Play boggle free online — no download, no signup. Solo or with friends!',
      images: [`${BASE_URL}/en/play-boggle-online-free/opengraph-image?v=2`],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        'x-default': `${BASE_URL}/en/play-boggle-online-free`,
        en: `${BASE_URL}/en/play-boggle-online-free`,
      },
    },
    robots: isTargetLocale ? { index: true, follow: true } : { index: false, follow: true },
  };
}

const stickerBadges = ['NO DOWNLOAD', 'NO SIGNUP', 'NO PAY-TO-WIN', 'PLAY IN 5s', '6 LANGUAGES', 'REAL-TIME', 'INSTANT FUN'];

const modes = [
  { href: 'quick-play', tone: 'lime', label: 'Solo', title: 'BEAT THE BOTS', desc: 'You vs sneaky AI rivals. Three difficulty tiers — pick your pain.', mascot: '/mascot/play.webp', cta: 'Play Solo Free' },
  { href: 'multiplayer', tone: 'pink', label: 'Multiplayer', title: 'BRING THE CHAOS', desc: 'Real-time word brawls with 2–50 friends. Share a code, drop in, fight.', mascot: '/mascot/dj.webp', cta: 'Play With Friends' },
  { href: 'daily', tone: 'cyan', label: 'Daily', title: 'WORD WHEEL', desc: 'One letter set, the whole world plays it. Chase the global record.', mascot: '/mascot/scholar.webp', cta: 'Spin The Wheel' },
] as const;

const stats = [
  { value: '5×5-7×7', label: 'Grid Sizes' },
  { value: '6', label: 'Languages' },
  { value: '50', label: 'Max Players' },
  { value: '70', label: 'Adventure Levels' },
];

const features = [
  'Free online — no download, no signup, no pay-to-win',
  'Solo mode vs AI bots at three sass levels',
  'Real-time multiplayer with 2–50 players',
  'Three grid sizes: 5×5, 6×6, 7×7',
  'Daily Word Wheel — chase the global record',
  'Combo scoring rewards lightning chains',
  'Phone, tablet, desktop — same game everywhere',
  'Six languages: EN · HE · SV · JA · ES · RU',
  'Adventure mode with boss battles & loot',
  'Brain drills to sharpen the word-brain',
];

const compareRows: ReadonlyArray<readonly [string, string, string, string]> = [
  ['What it is', 'Browser game', 'Board game', 'App'],
  ['Price', 'Free, with ads', 'You buy the set', 'Free, with ads and in-app purchases'],
  ['How you play', 'Everyone searches one live grid', 'Shake the tray and race a timer', 'Tiles on a crossword-style board'],
  ['Players', '2–50 in one room', 'Around one table', 'Friends, family or a Smart Match opponent'],
  ['On your own', 'Bots, daily puzzles, Adventure', 'You and the timer', 'Solo Challenge against WordMasters'],
];

const LINK_LINE = 'font-neo-body text-sm leading-relaxed text-neo-white';
const H3 = 'font-neo-display text-xl font-bold';

export default async function PlayBoggleOnlineFreePage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <LandingPage locale={locale} lang="en" play={{ href: `/${locale}/quick-play`, label: 'Play Free Now' }}>
      <script id="ld-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <script id="ld-howto" type="application/ld+json" dangerouslySetInnerHTML={{ __html: howToJsonLd }} />
      <script id="ld-app" type="application/ld+json" dangerouslySetInnerHTML={{ __html: softwareAppJsonLd }} />

      <LandingHero
        eyebrow="★ Browser-Native ★ Zero Install ★"
        title={
          <>
            Free <Mark>Boggle-style</Mark>
            <br />
            word game online.
            <br />
            No downloads.
          </>
        }
        lead={
          <>
            LexiClash is a free Boggle-style letter-grid game that runs in your browser, in 6 languages. Find words
            solo, or play with up to 50 friends in a real-time word brawl. Open the browser. Start playing. That&apos;s it.
            If you searched for a free Boggle app, this is a separate game that skips the store.
          </>
        }
        actions={
          <>
            <LandingButton href={`/${locale}/quick-play`}>▶ Play Free Now</LandingButton>
            <LandingButton href={`/${locale}/multiplayer`} variant="secondary">
              ★ Play w/ Friends
            </LandingButton>
          </>
        }
        art={{ src: '/landing/play-boggle-hero.webp', alt: 'LexiClash letter grid with kawaii mascot character', width: 1920, height: 1072 }}
        artTone="lime"
      >
        <BrandIndependenceNote locale="en" />
        <p className="text-xs font-bold uppercase tracking-wide text-neo-white/70">
          No download · No login · <span className="text-neo-lime">● live now</span> · browser-based · 6 languages · 2-50 players
        </p>
        <ul className="flex flex-wrap gap-2">
          {stickerBadges.map((b) => (
            <li key={b} className="rounded-full border-2 border-neo-black bg-neo-cream px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-neo-black">
              {b}
            </li>
          ))}
        </ul>
      </LandingHero>

      <StatStrip items={stats} />

      <div className="flex flex-col gap-4">
        <PlayBoggleWithFriendsSection locale={locale} />
        <div className="flex flex-col gap-1">
          <ApalabradosSinDescargarLink className={LINK_LINE} />
          <DescargarScrabblePcLink lead="En español, para el PC sin instalar nada:" className={LINK_LINE} />
          <AnagramSolverLink lead="Can't find a word on the grid? Run your letters through the free" className={LINK_LINE} />
          <GamesLikeBoggleLink lead="Want to see what else is out there? Compare six free" className={LINK_LINE} />
        </div>
      </div>

      <Link
        href="/en/words-with-friends-alternative"
        className="flex flex-col items-start gap-4 rounded-neo-lg border-3 border-neo-black bg-neo-cyan p-6 text-neo-black shadow-hard-xl motion-safe:transition-transform motion-safe:hover:-translate-y-1 sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wide">★ Looking for Words With Friends? ★</span>
          <h3 className="font-neo-display text-2xl font-bold leading-tight">
            A free Words With Friends alternative, in real time.
          </h3>
          <p className="max-w-xl">2-50 friends play the same grid simultaneously. A round takes 1 to 3 minutes. No download.</p>
        </div>
        <span className="shrink-0 rounded-neo-lg border-3 border-neo-black bg-neo-cream px-5 py-2.5 font-neo-display font-bold shadow-hard-lg">
          Compare →
        </span>
      </Link>

      <Section title="Pick your poison." intro="// 3 modes · 0 paywalls">
        <TileGrid
          items={modes.map((m) => ({
            href: `/${locale}/${m.href}`,
            tone: m.tone,
            icon: (
              <span className="mb-1 flex items-center justify-between">
                <span className="relative block h-20 w-20">
                  <Image src={m.mascot} alt="" fill sizes="80px" className="object-contain" unoptimized />
                </span>
                <span className="rounded-full border-2 border-neo-black bg-neo-cream px-2.5 py-0.5 text-[11px] font-bold uppercase">{m.label}</span>
              </span>
            ),
            title: m.title,
            body: (
              <>
                {m.desc}
                <span className="mt-3 block font-neo-display font-bold">{m.cta} →</span>
              </>
            ),
          }))}
        />
      </Section>

      <Section
        title="Three steps. One minute."
        intro="No tutorials. No onboarding wall. You'll be finding words before the kettle boils."
      >
        <Steps
          items={[
            { title: 'Open the browser', body: 'Hit lexiclash.live on phone, tablet, or laptop. No app store. No account. No vibe-killers.' },
            { title: 'Pick a mode', body: 'Solo vs bots, real-time multiplayer, daily Word Wheel, or boss-battle adventure mode.' },
            { title: 'Find words. Score. Win.', body: 'Connect adjacent letters. Longer words + faster chains = a fatter score and louder bragging rights.' },
          ]}
        />
      </Section>

      <section className="grid items-center overflow-hidden rounded-neo-lg border-3 border-neo-black bg-neo-pink text-neo-black shadow-hard-xl lg:grid-cols-2">
        <div className="relative aspect-[16/10] w-full border-b-3 border-neo-black lg:h-full lg:border-b-0 lg:border-e-3">
          <Image
            src="/landing/play-boggle-multiplayer.webp"
            alt="Three mascots competing on a LexiClash multiplayer letter board"
            fill
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-start gap-4 p-6 sm:p-10">
          <span className="text-xs font-bold uppercase tracking-wide">★ MULTIPLAYER ★</span>
          <h2 className="font-neo-display text-2xl font-bold leading-tight sm:text-3xl">The party starts when friends join.</h2>
          <p className="leading-relaxed">
            Play LexiClash online with up to 50 people at once. Spin up a room in 3 seconds, share a 6-character code or
            QR, 20 people on phones, one TV in the middle — chaos in six languages. Real-time scoring, combo
            streaks, the works.
          </p>
          <p className="leading-relaxed">
            Want the bigger board?{' '}
            <Link href={`/${locale}/play-boggle-5x5-online`} className="font-bold underline underline-offset-2">
              Play on a Boggle-style 5x5 board
            </Link>{' '}
            with 25 letters per round.
          </p>
          <LandingButton href={`/${locale}/multiplayer`} variant="dark">
            Start a Room →
          </LandingButton>
        </div>
      </section>

      <Section title="A Boggle-style game for the classroom.">
        <Prose>
          <p>
            LexiClash also works as a Boggle-style classroom game: share the link or QR code, and up to 50 students
            play live on the same word grid, for vocabulary practice, spelling drills, and ESL classes. Students join a class game free, with no account. A teacher can look around and try a sample game, then starts a 7-day Teacher Pro trial with a card before the first class. After that it is $9 a month. Run{' '}
            <Link href={`/${locale}/education/esl-word-games`}>vocabulary games for the classroom</Link>, see the{' '}
            <Link href={`/${locale}/education/boggle-for-the-classroom`}>Boggle-style classroom game guide</Link> or check
            out <Link href={`/${locale}/education/for-schools`}>LexiClash for Schools</Link>.
          </p>
        </Prose>
      </Section>

      <RoundSetupSection />

      <Section
        title="Is there a free Boggle app?"
        intro="Yes. Boggle With Friends is the official free app — ads, in-app purchases, and a download. LexiClash is a separate Boggle-style game you can play in the browser: free, with ads, no install and nothing to buy. The store figures below were read from the public listings on 1 Jan 2027."
      >
        <h3 className={H3}>LexiClash and the Boggle app, compared</h3>
        <CompareTable
          columns={['', 'LexiClash', 'Boggle With Friends, Android', 'Boggle With Friends, iPhone']}
          rows={[
            ['Price', 'Free, ads, no in-app purchases', 'Free, ads + in-app purchases', 'Free, in-app purchases from US$0.99'],
            ['Download', 'None in the browser', 'Required. 1M+ installs', 'Required. 499.5 MB'],
            ['Rating', 'No rating yet', '3.8★ from 26.8K reviews', '4.5 from 45K ratings'],
            ['Age', 'Everyone (Android app)', 'Everyone', '4+'],
            ['Offline', 'A room needs a connection', 'Listing says offline 24/7', 'Same listing: offline 24/7'],
            ['Players', '2–50 on one grid, live', 'Match, friends, tournaments', 'Same, plus a #79 Word chart rank'],
            ['Languages', '6: EN, HE, SV, JA, ES, RU', '9, including EN', 'EN + 8 more'],
            ['Round', '1–3 min', '2 min', '2 min'],
          ]}
          caption="Android: Google Play, com.zynga.boggle. iPhone: App Store id 1197041040. Token packs on that listing start at the Small Token Package, US$0.99. A Large Mega Freeze pack on the same listing is US$19.99. LexiClash sells neither."
        />
        <Prose className="pt-4">
          <h3>Play offline, or skip the install</h3>
          <p>
            The Boggle With Friends listing says you can play it offline, so pick that one for a flight.
            LexiClash does not do offline rooms. A match needs a connection, because everyone is on the same
            grid at once. What you skip is the install and the token packs. LexiClash has ads too: they can
            show on menus and between games, never during a multiplayer round.
          </p>
          <h3>A free round, scored — our points, not the classic 1</h3>
          <p>
            The classic Boggle table is: 3–4 letters score 1, 5 scores 2, 6 scores 3,
            7 scores 5, 8+ scores 11. LexiClash does not use that table. Base points, before any combo, are
            3 letters = 10, 4 = 20, 5 = 50, 6 = 100, 7 = 200, 8 or more = 500. Here is one 4×4 you can trace.
            Letters touch horizontally, vertically, or diagonally. No tile is reused inside a word.
          </p>
        </Prose>
        <div className="grid items-start gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
          <div className="mx-auto grid w-fit -rotate-2 grid-cols-4 gap-1.5 rounded-neo-lg border-3 border-neo-black bg-neo-cyan p-3 shadow-hard-xl">
            {['C', 'A', 'T', 'S', 'O', 'P', 'E', 'N', 'R', 'L', 'I', 'D', 'M', 'U', 'G', 'Y'].map((letter) => (
              <span
                key={letter}
                className="grid h-14 w-14 place-items-center rounded-neo border-3 border-neo-black bg-neo-yellow font-neo-display text-2xl font-bold text-neo-black sm:h-16 sm:w-16"
              >
                {letter}
              </span>
            ))}
          </div>
          <CompareTable
            highlight={2}
            columns={['Word', 'Path', 'LexiClash', 'Classic']}
            rows={[
              ['CAT', 'C-A-T across the top row', '10', '1'],
              ['OPEN', 'O-P-E-N across the second row', '20', '1'],
              ['TEND', 'T down to E, across to N, down to D', '20', '1'],
              ['PINE', 'P diagonal to I, diagonal to N, back to E', '20', '1'],
              ['Four words, same board', '', '70', '4'],
            ]}
            caption="Combos add more on top of the 70; the classic column stays at 1 point per 3–4 letter word. That scoring table is the one the game uses."
          />
        </div>
      </Section>

      <Section title="The good stuff, all included.">
        <CheckList items={features} />
      </Section>

      <Section title="LexiClash, Boggle and Words With Friends." intro="Three ways to play with letters. Words With Friends facts are from its store listings, read 1 Jan 2027.">
        <CompareTable columns={['Feature', 'LexiClash', 'Boggle', 'WWF']} rows={compareRows.map((r) => [...r])} />
      </Section>

      <Section title="Quick questions.">
        <FaqList items={faqs} />
      </Section>

      <Section
        title="More word fights."
        intro={
          <>
            Searching for the shake-the-tray game? Our{' '}
            <Link href={`/${locale}/boggle-word-shake-free`} className="font-bold text-neo-lime underline underline-offset-4">
              word shake
            </Link>{' '}
            page has the classic rules, a worked example board and a solo round.
          </>
        }
      >
        <TileGrid
          variant="paper"
          columns={4}
          items={[
            { href: 'daily-word-wheel', tag: 'DAILY', title: 'Daily Word Wheel', desc: 'New letter puzzle every day' },
            { href: 'lexiclash-vs-wordle', tag: 'VS', title: 'LexiClash vs Wordle', desc: 'Unlimited play vs 1 puzzle/day' },
            { href: 'lexiclash-vs-scrabble', tag: 'VS', title: 'LexiClash vs Scrabble GO', desc: 'Live rounds, no pay-to-win' },
            { href: 'best-online-word-games', tag: 'GUIDE', title: 'Best Word Games 2026', desc: 'Complete comparison guide' },
          ].map((c) => ({
            href: `/${locale}/${c.href}`,
            icon: <span className="text-xs font-bold uppercase tracking-wide text-neo-black/60">{c.tag}</span>,
            title: c.title,
            body: c.desc,
          }))}
        />
      </Section>

      <EducationIntentCta locale={locale} variant="teachers" />

      <CtaBand
        tone="yellow"
        title={
          <>
            Stop searching.
            <br />
            Start playing.
          </>
        }
        body={
          <>
            You searched &ldquo;boggle online free no download&rdquo;. LexiClash is a Boggle-style game that is free and runs in the browser.
            The friends are waiting. Push the button.
          </>
        }
        actions={
          <>
            <LandingButton href={`/${locale}/quick-play`}>▶ Play LexiClash Now</LandingButton>
            <LandingButton href={`/${locale}/multiplayer`} variant="secondary">
              ★ Invite Friends
            </LandingButton>
          </>
        }
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
