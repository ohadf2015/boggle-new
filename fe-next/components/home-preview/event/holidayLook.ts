'use client';

import { useSyncExternalStore } from 'react';
import { formatHolidayDay, holidayWindows, localDateIn, trackIndex, windowFor, type HolidayKey } from '@/lib/holidays/calendar';
import { getHolidayState, subscribeHoliday, type HolidayDomState } from '@/lib/holidays/holidayDom';
import { ARCADE_GAMES, gamesFor, type ArcadeGameId } from '@/lib/holidays/arcade/games';
import { landingFor, landingPath } from '@/lib/holidays/landing';

type T = (key: string, params?: Record<string, string | number>) => string;

export interface HolidayLook {
  key: HolidayKey;
  /** False while the holiday is only announced: its games are not open yet. */
  live: boolean;
  art: string;
  bg: string;
  prop: string;
  gift: string;
  title: string;
  /** "Night 3 of 8" while it runs, "Opens Dec 4" before; null when neither is known. */
  chip: string | null;
  /** The holiday hub, only while it is open. */
  href: string | null;
  /** The arcade's own name ("Hanukkah Arcade"). */
  arcade: string;
  /** The holiday's arcade games, in hub order, each with its cover and its own link while open. */
  games: { id: ArcadeGameId; cover: string; title: string; href: string | null }[];
  /** The day the games open (YYYY-MM-DD) while only announced; null once open. */
  opensOn: string | null;
  /** Whole days until they open while only announced; null once open. */
  daysLeft: number | null;
  /** While only announced: "9 days to go", "Opens tomorrow"; null once open. */
  countdown: string | null;
  /** While only announced: the holiday's own page, which says what is coming (null where the language has none). */
  soonHref: string | null;
}

const ART: Record<HolidayKey, Pick<HolidayLook, 'art' | 'bg' | 'prop' | 'gift'>> = {
  hanukkah: { art: '/holidays/m-hanukkah.webp', bg: 'bg-neo-holiday-blue', prop: '/holidays/props-dreidel.webp', gift: '/holidays/props-gift-blue.webp' },
  christmas: { art: '/holidays/m-christmas.webp', bg: 'bg-neo-holiday-red', prop: '/holidays/props-ornament.webp', gift: '/holidays/props-gift-red.webp' },
};

const noHoliday = (): HolidayDomState | null => null;

/** The holiday the page class already wears, read straight from that store so it never waits on auth (the home defers it). */
export function useHolidayLook(lang: string, t: T): HolidayLook | null {
  const dom = useSyncExternalStore(subscribeHoliday, getHolidayState, noHoliday);
  if (!dom?.holiday || dom.phase === 'off') return null;
  const key = dom.holiday;
  const live = dom.phase === 'live';
  const today = localDateIn(new Date());
  const win = live ? windowFor(key, today, lang) : null;
  const night = win ? trackIndex(win, today) : null;
  const opens = live ? null : holidayWindows(Number(today.slice(0, 4)), lang).find((w) => w.key === key)?.start ?? null;
  const chip = night !== null && win
    ? t(`holiday.arcade.lobby.${key === 'hanukkah' ? 'night' : 'day'}`, { n: night + 1, total: win.trackDays.length })
    : opens
      ? t('holiday.home.opens', { date: formatHolidayDay(opens, lang) })
      : null;
  const href = live ? `/${lang}/holiday-arcade` : null;
  const games = gamesFor(key).map((id) => ({ id, cover: ARCADE_GAMES[id].cover, title: t(`holiday.arcade.${id}.title`), href: href ? `${href}?g=${id}` : null }));
  const daysLeft = opens ? Math.max(0, Math.round((Date.parse(opens) - Date.parse(today)) / 86_400_000)) : null;
    const landing = live ? null : landingFor(key, lang);
  const countdown = daysLeft === 1 ? t('holiday.home.tomorrow') : daysLeft ? t('holiday.home.daysLeft', { count: daysLeft }) : null;
  return { key, live, ...ART[key], title: t(`holiday.event.${key}.title`), chip, href, arcade: t(`holiday.arcade.${key}.title`), games, opensOn: opens, daysLeft, countdown, soonHref: landing ? landingPath(landing) : null };
}
