'use client';

import Link from 'next/link';
import { Lock, Play } from 'lucide-react';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { formatHolidayDay } from '@/lib/holidays/calendar';
import type { HolidayLook } from './holidayLook';
import styles from './eventMotion.module.css';

type T = (key: string, params?: Record<string, string | number>) => string;

const SHELL = 'flex h-[52px] w-full max-w-[420px] -rotate-1 items-center gap-2.5 rounded-2xl border-[3px] border-black pe-1.5 ps-2 shadow-[0_4px_0_0] shadow-neo-black';

/** The holiday arcade as a ticket on the poster: its games, the night or the day it opens, and one tap in. */
export function HolidayTicket({ look, lang, t, animate }: { look: HolidayLook; lang: string; t: T; animate: boolean }) {
  const open = look.live && look.href;
  const sub = open
    ? [t('holiday.home.games', { n: look.games.length }), look.chip].filter(Boolean).join(' · ')
    : look.opensOn
      ? [t('holiday.arcade.tileLocked', { date: formatHolidayDay(look.opensOn, lang) }), look.countdown].filter(Boolean).join(' · ')
      : look.chip ?? '';
  const body = (
    <>
      <span className="flex shrink-0 -space-x-3 rtl:space-x-reverse" aria-hidden="true">
        {look.games.map((g, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- 34px game cover the arcade already ships
          <img key={g.id} src={g.cover} alt="" width={34} height={34} loading="lazy" decoding="async" className={`size-[34px] rounded-lg border-2 border-black object-cover ${i % 2 ? 'rotate-6' : '-rotate-6'} ${open ? '' : 'grayscale'}`} />
        ))}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate font-neo-display text-base font-bold">{look.arcade}</span>
        <span className={`block truncate text-xs font-bold ${open ? 'text-neo-lime' : 'text-neo-cream/75'}`}>{sub}</span>
      </span>
      {open ? (
        <span className="flex h-10 shrink-0 items-center gap-1 rounded-xl border-[3px] border-black bg-neo-lime px-2.5 font-neo-display text-sm font-bold text-black">
          <Play className="size-4 fill-black rtl:-scale-x-100" aria-hidden="true" />
          {t('holiday.home.play')}
        </span>
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-black bg-neo-cream text-black">
          <Lock className="size-5" aria-hidden="true" />
        </span>
      )}
    </>
  );
  if (open) {
    return (
      <Link
        href={look.href!}
        data-testid="hp-event-holiday"
        data-state="open"
        onClick={() => trackLandingCtaClick('home_holiday_tag', { holiday: look.key, look: 'ticket' })}
        className={`${SHELL} bg-black text-neo-cream transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40 ${animate ? styles.slab : ''}`}
      >
        {body}
      </Link>
    );
  }
  const soon = `${SHELL} bg-black text-neo-cream ${animate ? styles.slab : ''}`;
  // Before it opens, the ticket leads to the holiday's own page, which says what is coming.
  return look.soonHref ? (
    <Link href={look.soonHref} data-testid="hp-event-holiday" data-state="soon" onClick={() => trackLandingCtaClick('home_holiday_tag', { holiday: look.key, look: 'ticket', open: false })} className={`${soon} focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40`}>
      {body}
    </Link>
  ) : (
    <p data-testid="hp-event-holiday" data-state="soon" className={soon}>
      {body}
    </p>
  );
}
