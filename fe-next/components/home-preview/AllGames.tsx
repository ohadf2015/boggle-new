import Link from 'next/link';

const GROUPS = [
  {
    key: 'daily',
    accent: 'bg-neo-yellow',
    games: [
      ['dailyChallenge', 'daily'],
      ['wordHunt', 'daily/word-hunt'],
      ['wordWheel', 'daily-word-wheel'],
      ['wordBridge', 'connections'],
    ],
  },
  {
    key: 'solo',
    accent: 'bg-neo-lime',
    games: [
      ['classic', 'quick-play?mode=classic'],
      ['blast', 'blast'],
      ['earthquake', 'singleplayer?preset=earthquake'],
      ['wheelRush', 'quick-play?mode=wheel-rush'],
      ['wordTower', 'word-tower'],
      ['weekly', 'quick-play?weekly=1'],
      ['wordCraft', 'word-craft'],
      ['adventure', 'adventure'],
      ['brainGym', 'brain'],
    ],
  },
  {
    key: 'friends',
    accent: 'bg-neo-pink',
    games: [
      ['multiplayer', 'multiplayer'],
      ['party', 'party'],
    ],
  },
] as const;

/** Every live game in one plain list, so nothing is more than one click from home. */
export function AllGames({ lang, t }: { lang: string; t: (key: string) => string }) {
  return (
    <section aria-labelledby="hp-all-games-title" data-testid="hp-all-games-list">
      <h2 id="hp-all-games-title" className="mb-4 font-neo-display text-2xl font-bold text-neo-cream lg:mb-6 lg:text-5xl">
        {t('homePlay.allGames.title')}
      </h2>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        {GROUPS.map((g) => (
          <div key={g.key} className="min-w-0">
            <h3 className="mb-2 flex items-center gap-2 font-neo-display text-base font-bold text-neo-cream lg:text-lg">
              <span aria-hidden="true" className={`h-3 w-3 rounded-sm border-2 border-black ${g.accent}`} />
              {t(`homePlay.allGames.${g.key}`)}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {g.games.map(([name, href]) => (
                <li key={name}>
                  <Link
                    href={`/${lang}/${href}`}
                    className="inline-block rounded-xl border-2 border-black bg-neo-cream px-3 py-1.5 text-sm font-bold text-black shadow-[0_3px_0_0_rgb(0_0_0)] transition-colors duration-150 hover:bg-neo-white lg:text-base"
                  >
                    {t(`homePlay.allGames.games.${name}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
