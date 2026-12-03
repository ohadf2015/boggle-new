'use client';

import { useSyncExternalStore } from 'react';
import { formatHolidayDay, holidayWindows, localDateIn, trackIndex, windowFor, type HolidayKey } from '@/lib/holidays/calendar';
import { getHolidayState, subscribeHoliday, type HolidayDomState } from '@/lib/holidays/holidayDom';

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
  return { key, live, ...ART[key], title: t(`holiday.event.${key}.title`), chip, href: live ? `/${lang}/holiday-arcade` : null };
}
