'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PressSurface } from '@/components/motion/PressSurface';

interface Game {
  id: string;
  href: string;
  titleKey: string;
  lineKey: string;
  bg: string;
  tilt: string;
  /** `still`: one frame of an animated `src`, shown on phones (see GameArt). */
  art: { src: string; still?: string } | { tower: string[] };
}

/** Ordered by how often players finish a mode and come back to it; Word Tower (WORD_TOWER) always closes the shelf. */
const GAMES: Game[] = [
  {
    id: 'blast',
    href: 'blast',
    titleKey: 'homeFresh.modes.items.blast.title',
    lineKey: 'homeFresh.modes.items.blast.line',
    bg: 'bg-neo-pink',
    tilt: 'rotate-1',
    art: { src: '/mascot/mindblown-nobg.webp', still: '/mascot/stills/mindblown-nobg.webp' },
  },
  {
    id: 'bridge',
    href: 'connections',
    titleKey: 'homeFresh.modes.items.connections.title',
    lineKey: 'homeFresh.modes.items.connections.line',
    bg: 'bg-neo-yellow',
    tilt: '-rotate-1',
    art: { src: '/mascot/bridge-cheer-nobg.webp' },
  },
  {
    id: 'earthquake',
    href: 'singleplayer?preset=earthquake',
    titleKey: 'homeFresh.modes.items.earthquake.title',
    lineKey: 'homeFresh.modes.items.earthquake.line',
    bg: 'bg-neo-orange',
    tilt: 'rotate-1',
    art: { src: '/mascot/panic-nobg.webp', still: '/mascot/stills/panic-nobg.webp' },
  },
];

/** Kept but no longer featured (owner's call, 2026-12): last on the shelf, and its daily climb is not promoted. */
const WORD_TOWER: Game = {
  id: 'tower',
  href: 'word-tower',
  titleKey: 'homeFresh.modes.items.wordTower.title',
  lineKey: 'homeFresh.modes.items.wordTower.line',
  bg: 'bg-neo-cyan',
  tilt: '-rotate-2',
  art: { tower: ['S', 'T', 'A', 'C', 'K'] },
};

/*
 * Off the shelf since the Dec 10 mode audit: 30-day PostHog (lexiclash, bots
 * and test accounts out) had Adventure at 5 players, Brain Gym at 4 and solo
 * Word Craft at 3. Their pages stay up for search and direct links. To bring
 * one back, restore its GAMES entry from the commit that removed it.
 */

/** Linked from the old home. The weekly board took a retired mode's slot on the shelf. */
const EXTRAS: Game[] = [
  { id: 'weekly', href: 'quick-play?weekly=1', titleKey: 'homePlay.weeklyTitle', lineKey: 'homePlay.weeklyLine', bg: 'bg-neo-yellow', tilt: 'rotate-1', art: { tower: ['A', 'B', 'C', 'D', 'E'] } },
];

/** Admin and beta preview: the old home showed it only to them, so the new shelf does the same. */
const CROSSWORD: Game = {
  id: 'crossword',
  href: 'crossword',
  titleKey: 'crossword.name',
  lineKey: 'crossword.tagline',
  bg: 'bg-neo-cream',
  tilt: 'rotate-1',
  art: { src: '/mascot/scholar.webp' },
};


const TOWER_OFFSET = ['ms-3', 'ms-0', 'ms-4', 'ms-1', 'ms-2'];

function GameArt({ art }: { art: Game['art'] }) {
  if ('src' in art && art.still) {
    // The animated mascots are 220-540 KB each (100+ frames): 1.6 MB and constant
    // frame decoding on the home page of a phone. Phones get one still frame
    // (~5 KB); the <source> means desktop alone downloads the animation.
    return (
      <picture>
        <source media="(min-width: 1024px)" srcSet={art.src} />
        <img
          src={art.still}
          alt=""
          width={256}
          height={256}
          loading="lazy"
          decoding="async"
          data-testid="hp-game-art"
          className="h-20 w-20 lg:h-32 lg:w-32"
        />
      </picture>
    );
  }
  if ('src' in art) {
    return <Image src={art.src} alt="" width={256} height={256} unoptimized className="h-20 w-20 lg:h-32 lg:w-32" />;
  }
  return (
    <div className="flex h-20 flex-col-reverse justify-start lg:h-32" dir="ltr" aria-hidden="true">
      {art.tower.map((ch, i) => (
        <span
          key={ch}
          className={`-mt-px flex h-4 w-9 items-center justify-center rounded-[4px] border-2 border-black bg-neo-cream font-neo-display text-[10px] font-bold text-black lg:h-6 lg:w-14 lg:text-sm ${TOWER_OFFSET[i]}`}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

/** A shelf of game cartridges: each tilted a little, each its own colour. */
export function MoreGames({ lang, t, showCrossword = false }: { lang: string; t: (key: string) => string; showCrossword?: boolean }) {
  const games = [...GAMES, ...EXTRAS, ...(showCrossword ? [CROSSWORD] : []), WORD_TOWER];
  return (
    <section aria-labelledby="hp-games-title" data-testid="hp-games">
      <div className="mb-4 flex items-end justify-between gap-3 lg:mb-6">
        <div>
          <h2 id="hp-games-title" className="font-neo-display text-2xl font-bold text-neo-cream lg:text-5xl">
            {t('homeFresh.modes.next')}
          </h2>
          <p className="mt-1 text-sm text-neo-white/65 lg:text-lg">{t('homePlay.gamesLine')}</p>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-5 lg:gap-5">
        {games.map((g) => (
          <li key={g.id}>
            <PressSurface asChild lip={4}>
              <Link
                href={`/${lang}/${g.href}`}
                className={`group flex h-full flex-col overflow-hidden rounded-2xl border-[3px] border-black text-black hover:rotate-0 lg:rounded-3xl ${g.bg} ${g.tilt}`}
              >
                <div className="relative flex items-end justify-center border-b-[3px] border-black bg-neo-navy pt-3 lg:pt-6">
                  <span aria-hidden="true" className="absolute inset-x-0 top-1.5 flex justify-center gap-1 lg:top-3">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <span key={n} className="h-1 w-3 rounded-full bg-neo-white/20 lg:w-5" />
                    ))}
                  </span>
                  <GameArt art={g.art} />
                </div>
                <div className="flex flex-1 flex-col gap-0.5 p-2.5 lg:p-4">
                  <h3 className="font-neo-display text-base font-bold leading-tight break-words hyphens-auto lg:text-xl">{t(g.titleKey)}</h3>
                  <p className="text-[12px] leading-snug font-medium lg:text-base">{t(g.lineKey)}</p>
                </div>
              </Link>
            </PressSurface>
          </li>
        ))}
      </ul>
    </section>
  );
}
