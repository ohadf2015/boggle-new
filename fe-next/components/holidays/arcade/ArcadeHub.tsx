'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowLeft, Play, Trophy, Users } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useArcadeGate } from './useArcadeGate';
import { ARCADE_GAMES, gamesFor, isArcadeGame, type ArcadeGameId } from '@/lib/holidays/arcade/games';
import { cn } from '@/lib/utils';
import ArcadeGameHost from './ArcadeGameHost';
import ArcadeCard from './ArcadeCard';
import { prefetchGame } from './gameLoaders';
import { isPartyGame } from '@/lib/holidays/arcade/party/games';

import ArcadeMoreFun from './ArcadeMoreFun';
import HolidayEventCard from '@/components/holidays/HolidayEventCard';
import PartyCodeJoin from './party/PartyCodeJoin';
import { localDateIn, trackIndex, windowFor } from '@/lib/holidays/calendar';
import styles from './arcade.module.css';

const PartyTv = dynamic(() => import('./party/PartyTv'), { ssr: false });
const PartyPhone = dynamic(() => import('./party/PartyPhone'), { ssr: false });
const ArcadeBoardSheet = dynamic(() => import('./board/ArcadeBoardSheet'), { ssr: false });

const LOOK = {
  hanukkah: { hero: '/holidays/hero-hanukkah.webp', stripe: 'bg-neo-holiday-blue', bulbs: ['bg-neo-cream', 'bg-neo-lime', 'bg-neo-holiday-snow'], chip: 'bg-neo-holiday-blue text-neo-white' },
  christmas: { hero: '/holidays/hero-christmas.webp', stripe: 'bg-neo-holiday-red', bulbs: ['bg-neo-cream', 'bg-neo-lime', 'bg-neo-holiday-pine'], chip: 'bg-neo-holiday-red text-neo-white' },
} as const;

export default function ArcadeHub() {
  const { t, language } = useLanguage();
  const { holiday, resolved } = useArcadeGate();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const raw = params.get('g');
  const selected: ArcadeGameId | null = holiday && isArcadeGame(raw) && ARCADE_GAMES[raw].holiday === holiday ? raw : null;
  const rawParty = params.get('party');
  const party = rawParty && /^[A-Za-z0-9]{4}$/.test(rawParty) ? rawParty.toUpperCase() : null;
  const [board, setBoard] = useState<ArcadeGameId | null>(null);

  useEffect(() => {
    if (resolved && !holiday && !party) router.replace(`/${language}`);
  }, [resolved, holiday, party, router, language]);

  const go = useCallback(
    (g: ArcadeGameId | null) => {
      const q = new URLSearchParams(params.toString());
      if (g) q.set('g', g);
      else q.delete('g');
      const qs = q.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  if (party) return <PartyPhone code={party} />;

  if (!resolved || !holiday) {
    return <div className="mx-auto mt-6 h-96 w-full max-w-lg animate-pulse rounded-2xl bg-neo-navy-light/60" role="status" aria-label={t('holiday.arcade.loading')} />;
  }

  if (selected && params.get('mode') === 'tv' && isPartyGame(selected)) return <PartyTv game={selected} holiday={holiday} onExit={() => go(null)} />;
  if (selected) return <ArcadeGameHost key={selected} holiday={holiday} game={selected} onExit={() => go(null)} onPick={go} />;

  const games = gamesFor(holiday);
  const today = localDateIn(new Date());
  const win = windowFor(holiday, today, language);
  const night = win ? trackIndex(win, today) : null;
  const look = LOOK[holiday];

  return (
    <section aria-labelledby="arcade-title" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-10 pt-3 text-neo-white">
      <nav className="flex items-center justify-between gap-2">
        <Link
          href={`/${language}`}
          data-testid="arcade-home"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-[3px] border-black bg-neo-cream px-3 font-neo-display text-sm font-black text-neo-navy shadow-hard-sm active:translate-x-px active:translate-y-px active:shadow-hard-pressed"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          {t('holiday.arcade.lobby.home')}
        </Link>
        {night !== null && win && (
          <span data-testid="arcade-night" className={cn('rounded-full border-[3px] border-black px-3 py-1 font-neo-display text-sm font-black shadow-hard-sm tabular-nums', look.chip)}>
            {t(`holiday.arcade.lobby.${holiday === 'hanukkah' ? 'night' : 'day'}`, { n: night + 1, total: win.trackDays.length })}
          </span>
        )}
      </nav>

      {/* The arcade's poster: the holiday's colour, its lights, the hero art, and the two things to do here. */}
      <header data-testid="arcade-poster" className={cn('relative overflow-hidden rounded-3xl border-[3px] border-black shadow-hard-lg', look.stripe)}>
        <span aria-hidden="true" className={cn('pointer-events-none absolute inset-0', styles.posterDots)} />
        <div className={cn(styles.lights, 'absolute inset-x-3 top-2.5 z-[1]')} aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className={cn(styles.bulb, look.bulbs[i % look.bulbs.length])} />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={look.hero} alt="" className="relative mx-3 mt-8 aspect-[21/9] w-[calc(100%-1.5rem)] -rotate-1 rounded-2xl border-[3px] border-black object-cover shadow-hard sm:aspect-[3/1]" />
        <div className="relative p-4 pt-3 sm:p-5">
          <h1 id="arcade-title" className="font-neo-display text-[2.6rem] font-black leading-[0.9] text-neo-white [text-shadow:3px_3px_0_rgb(0_0_0)] sm:text-6xl">{t(`holiday.arcade.${holiday}.title`)}</h1>
          <p className="mt-2 text-sm font-bold text-neo-white/90 sm:text-base">{t(`holiday.arcade.${holiday}.subtitle`)}</p>
          <div className="mt-4 grid grid-cols-[1fr_auto] gap-2.5">
            <button
              type="button"
              data-testid="arcade-play-now"
              onClick={() => go(games[0])}
              onPointerDown={() => prefetchGame(games[0])}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-[3px] border-black bg-neo-lime px-4 font-neo-display text-lg font-black text-black shadow-hard active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-pressed"
            >
              <Play className="size-5 fill-black rtl:-scale-x-100" aria-hidden="true" />
              {t('holiday.arcade.lobby.playNow')}
            </button>
            <button
              type="button"
              data-testid="arcade-hub-board"
              onClick={() => setBoard(games[0])}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border-[3px] border-black bg-neo-cream px-3 font-neo-display text-sm font-black text-black shadow-hard active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-pressed"
            >
              <Trophy className="size-4" aria-hidden="true" />
              {t('holiday.arcade.board.open')}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 font-neo-display text-2xl font-black text-neo-cream">
          <Users className="size-6" aria-hidden="true" />
          {t('holiday.arcade.family.section')}
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {games.map((g, i) => (
            <li key={g} className={cn(i === 0 && 'col-span-2 sm:col-span-1')}>
              <ArcadeCard game={g} wide={i === 0} onPick={() => go(g)} onWarm={() => prefetchGame(g)} />
            </li>
          ))}
        </ul>
      </div>
      <p className="-mt-2 text-center text-xs text-neo-white/60">{t('holiday.arcade.coinNote')}</p>

      <div id="holiday-event" className="scroll-mt-20 empty:hidden">
        <HolidayEventCard inHub />
      </div>
      <PartyCodeJoin label={t('holiday.arcade.party.haveCode')} cta={t('holiday.arcade.party.join')} onJoin={(code) => router.push(`${pathname}?party=${code}`)} />

      <ArcadeMoreFun holiday={holiday} lang={language} t={t} />
      {board && (
        <ArcadeBoardSheet
          open
          onClose={() => setBoard(null)}
          holiday={holiday}
          game={board}
          onGame={setBoard}
          surface="hub"
          onPlay={(g) => {
            setBoard(null);
            go(g);
          }}
        />
      )}
    </section>
  );
}
