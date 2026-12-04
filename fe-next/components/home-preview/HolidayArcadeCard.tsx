'use client';

import Link from 'next/link';
import { Gamepad2, Lock } from 'lucide-react';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { formatHolidayDay } from '@/lib/holidays/calendar';
import { useHolidayLook } from './event/holidayLook';

type T = (key: string, params?: Record<string, string | number>) => string;

// Every row has a fixed height, so the card is as tall before the holiday is read as after.
const CARD = 'relative h-[298px] overflow-hidden rounded-3xl border-[3px] border-black text-start shadow-[0_6px_0_0] shadow-neo-black';
const BULBS = ['bg-neo-lime', 'bg-neo-cream', 'bg-neo-pink', 'bg-neo-cyan'];

/** The holiday arcade as its own home card, right under the poster: each game opens straight from its tile. */
export function HolidayArcadeCard({ lang, t }: { lang: string; t: T }) {
  const look = useHolidayLook(lang, t);
  if (!look) return <div aria-hidden="true" className={`${CARD} bg-neo-navy-light`} />;
  const open = look.live && !!look.href;
  return (
    <section data-testid="hp-holiday-arcade" data-state={open ? 'open' : 'soon'} className={`${CARD} ${open ? look.bg : 'bg-neo-navy-light'}`}>
      <div aria-hidden="true" className="flex h-5 justify-between px-4 pt-2.5">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={`size-2.5 rounded-full border-2 border-black ${open ? BULBS[i % BULBS.length] : 'bg-neo-white/30'}`} />
        ))}
      </div>
      {/* The night, or the countdown, hangs over the lights so the arcade's name keeps the whole row. */}
      {(open ? look.chip : look.countdown) ? (
        <span className="absolute end-3 top-1.5 z-10 rotate-3 whitespace-nowrap rounded-full border-[3px] border-black bg-neo-cream px-2 py-0.5 font-neo-display text-xs font-bold text-black">
          {open ? look.chip : look.countdown}
        </span>
      ) : null}
      <div className="flex h-[52px] items-center gap-3 px-4 pt-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- holiday prop sprite */}
        <img src={look.prop} alt="" width={44} height={44} loading="lazy" decoding="async" className={`size-11 shrink-0 -rotate-6 object-contain ${open ? '' : 'grayscale'}`} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-neo-display text-xl font-bold leading-none text-white">{look.arcade}</h2>
          <p className="mt-1 truncate text-xs font-bold text-white/80">{open ? t('holiday.arcade.tileSubtitle') : t('holiday.arcade.tileLocked', { date: look.opensOn ? formatHolidayDay(look.opensOn, lang) : '' })}</p>
        </div>
      </div>
      <ul className="grid grid-cols-3 gap-2.5 px-4 pt-3">
        {look.games.map((g) => {
          const tile = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- game cover the arcade already ships */}
              <img src={g.cover} alt="" width={120} height={90} loading="lazy" decoding="async" className={`h-[76px] w-full border-b-[3px] border-black object-cover ${open ? '' : 'grayscale'}`} />
              <span className="flex h-10 items-center justify-center gap-1 px-1 text-center font-neo-display text-[13px] font-bold leading-tight">
                {open ? null : <Lock className="size-3.5 shrink-0" aria-hidden="true" />}
                <span className="line-clamp-2">{g.title}</span>
              </span>
            </>
          );
          const cls = 'flex flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-neo-cream text-black shadow-[0_3px_0_0] shadow-neo-black';
          return (
            <li key={g.id}>
              {open && g.href ? (
                <Link href={g.href} onClick={() => trackLandingCtaClick('home_holiday_game', { holiday: look.key, game: g.id })} className={`${cls} transition-transform active:translate-y-0.5`}>{tile}</Link>
              ) : (
                <div aria-disabled="true" className={`${cls} opacity-80`}>{tile}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="p-4">
        {open ? (
          <Link
            href={look.href!}
            onClick={() => trackLandingCtaClick('home_holiday_card', { holiday: look.key })}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border-[3px] border-black bg-neo-lime font-neo-display text-lg font-bold text-black shadow-[0_4px_0_0] shadow-neo-black transition-transform active:translate-y-0.5"
          >
            <Gamepad2 className="size-5" aria-hidden="true" />
            {t('holiday.home.allGames')}
          </Link>
        ) : (() => {
          const soon = 'flex h-12 items-center justify-center gap-2 rounded-2xl border-[3px] border-black bg-black font-neo-display text-base font-bold text-neo-cream';
          const inner = (
            <>
              <Lock className="size-4" aria-hidden="true" />
              {look.chip}
            </>
          );
          // Before it opens, the bar leads to the holiday's own page, which says what is coming.
          return look.soonHref ? <Link href={look.soonHref} className={soon}>{inner}</Link> : <p className={soon}>{inner}</p>;
        })()}
      </div>
    </section>
  );
}
