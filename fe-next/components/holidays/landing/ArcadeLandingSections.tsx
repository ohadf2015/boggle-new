import Image from 'next/image';
import Link from 'next/link';
import { ARCADE_GAMES, type ArcadeGameId } from '@/lib/holidays/arcade/games';
import { isPartyGame } from '@/lib/holidays/arcade/party/games';
import { arcadeGameHref, type ArcadeLandingHoliday } from '@/lib/holidays/arcadeLanding';
import { fill, formatLandingDate } from '@/lib/holidays/landingCopy';
import type { ArcadeLandingCopy } from '@/lib/holidays/arcadeLandingCopy';
import styles from './landing.module.css';

const H2 = 'mb-5 font-neo-display text-2xl font-black sm:text-3xl';
const CHIP = 'rounded-neo-pill border-2 border-neo-black px-2.5 py-0.5 text-xs font-bold';
const CARD = `${styles.coverCard} overflow-hidden rounded-neo-lg border-3 border-neo-black bg-neo-navy-light shadow-hard`;

/** Classroom pages lead with the games a whole class can join from phones. */
export function orderGames(games: readonly ArcadeGameId[], classroom: boolean): ArcadeGameId[] {
  if (!classroom) return [...games];
  return [...games.filter(isPartyGame), ...games.filter((g) => !isPartyGame(g))];
}

interface GameCardProps {
  id: ArcadeGameId;
  copy: ArcadeLandingCopy;
  holiday: ArcadeLandingHoliday['holiday'];
  locale: string;
  live: boolean;
}

function GameCard({ id, copy, holiday, locale, live }: GameCardProps) {
  const game = copy.games[id];
  const meta = ARCADE_GAMES[id];
  const party = isPartyGame(id);
  const href = arcadeGameHref(locale, holiday, id);
  const thumb = (
    <div className="relative aspect-square overflow-hidden border-e-3 border-neo-black sm:aspect-[4/3] sm:border-b-3 sm:border-e-0">
      <Image src={meta.cover} alt="" fill sizes="(min-width: 640px) 300px, 112px" className={`${styles.cover} object-cover`} />
    </div>
  );
  return (
    <article data-testid={`arcade-landing-game-${id}`} className={`${CARD} grid grid-cols-[7rem_1fr] sm:flex sm:flex-col`}>
      {live ? (
        <Link href={href} tabIndex={-1} aria-hidden className="block">
          {thumb}
        </Link>
      ) : (
        thumb
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
        <h3 className="text-lg font-black leading-tight">
          {live ? (
            <Link href={href} className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cream">
              {game?.name}
            </Link>
          ) : (
            game?.name
          )}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <span className={`${CHIP} bg-neo-cream text-neo-navy`}>{fill(copy.seconds, { n: String(meta.seconds) })}</span>
          <span className={`${CHIP} bg-neo-navy text-neo-cream`}>{copy.onePhone}</span>
          {party && <span className={`${CHIP} bg-neo-lime text-neo-navy`}>{copy.bigScreen}</span>}
        </div>
        <p className="text-sm leading-relaxed text-neo-gray-200">{game?.blurb}</p>
        <p className="text-sm font-bold text-neo-cream">{game?.how}</p>
        {live && party && (
          <Link
            href={arcadeGameHref(locale, holiday, id, true)}
            className="mt-auto self-start rounded-neo border-3 border-neo-black bg-neo-lime px-3 py-1.5 text-sm font-black text-neo-navy shadow-hard-sm active:translate-x-px active:translate-y-px active:shadow-hard-pressed"
          >
            {copy.playOnTv}
          </Link>
        )}
      </div>
    </article>
  );
}

interface GamesProps {
  copy: ArcadeLandingCopy;
  holidays: readonly ArcadeLandingHoliday[];
  locale: string;
  classroom: boolean;
}

function OffChip({ copy, holiday }: { copy: ArcadeLandingCopy; holiday: ArcadeLandingHoliday }) {
  const win = holiday.season.window;
  if (holiday.season.phase === 'live' || !win) return null;
  return <span className={`${CHIP} bg-neo-holiday-snow text-sm text-neo-navy`}>{fill(copy.gamesOff, { start: formatLandingDate(win.start, copy.dateLocale) })}</span>;
}

export function GamesSection({ copy, holidays, locale, classroom }: GamesProps) {
  return (
    <section data-testid="arcade-landing-games" className="mt-12">
      <h2 className={H2}>{copy.gamesTitle}</h2>
      <p className="mb-5 text-neo-gray-200">{copy.gamesBody}</p>
      {holidays.map((h) => (
        <div key={h.holiday} className="mb-8 last:mb-0">
          {holidays.length > 1 ? (
            <h3 className="mb-3 flex flex-wrap items-center gap-2 font-neo-display text-xl font-black text-neo-cream">
              {copy.holidayHeading[h.holiday]}
              <OffChip copy={copy} holiday={h} />
            </h3>
          ) : (
            <div className="mb-3 empty:hidden">
              <OffChip copy={copy} holiday={h} />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            {orderGames(h.games, classroom).map((id) => (
              <GameCard key={id} id={id} copy={copy} holiday={h.holiday} locale={locale} live={h.season.phase === 'live'} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export function StepsSection({ copy }: { copy: ArcadeLandingCopy }) {
  return (
    <section className="mt-12">
      <h2 className={H2}>{copy.stepsTitle}</h2>
      <ol className="grid gap-4 sm:grid-cols-2">
        {copy.steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-neo-lg border-3 border-neo-black bg-neo-navy-light p-4 shadow-hard">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border-3 border-neo-black bg-neo-cream font-neo-display text-lg font-black text-neo-navy">
              {i + 1}
            </span>
            <div>
              <h3 className="mb-1 text-lg font-black text-neo-cream">{s.title}</h3>
              <p className="text-sm leading-relaxed text-neo-gray-200">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RelatedSection({ copy, locale }: { copy: ArcadeLandingCopy; locale: string }) {
  return (
    <nav aria-labelledby="arcade-related" className="mt-12">
      <h2 id="arcade-related" className={H2}>
        {copy.relatedTitle}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {copy.related.map((r) => (
          <li key={r.href}>
            <Link
              href={`/${locale}${r.href}`}
              className="flex min-h-12 items-center justify-between gap-3 rounded-neo border-3 border-neo-black bg-neo-navy-light px-4 py-3 font-bold shadow-hard-sm hover:bg-neo-navy-light/70"
            >
              <span>{r.label}</span>
              <span aria-hidden className="rtl:rotate-180">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
