// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { __resetHolidayStore } from '@/lib/holidays/holidayDom';
import { useHolidayLook } from '../holidayLook';

const t = (key: string, params: Record<string, string | number> = {}) => `${key}${Object.keys(params).length ? JSON.stringify(params) : ''}`;
const wear = (...classes: string[]) => {
  document.documentElement.className = classes.join(' ');
  __resetHolidayStore();
};

describe('useHolidayLook', () => {
  afterEach(() => {
    vi.useRealTimers();
    wear();
  });

  it('given no holiday class on the page, then there is no holiday look', () => {
    wear();
    expect(renderHook(() => useHolidayLook('en', t)).result.current).toBeNull();
  });

  it('given Hanukkah is live on its third night, then the look is blue, links to the hub and counts the night', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 6, 12));
    wear('holiday-hanukkah', 'holiday-live');
    const look = renderHook(() => useHolidayLook('he', t)).result.current!;
    expect(look).toMatchObject({ key: 'hanukkah', live: true, art: '/holidays/m-hanukkah.webp', bg: 'bg-neo-holiday-blue', href: '/he/holiday-arcade', title: 'holiday.event.hanukkah.title' });
    expect(look.chip).toBe('holiday.arcade.lobby.night{"n":3,"total":8}');
    expect(look.arcade).toBe('holiday.arcade.hanukkah.title');
    expect(look.games.map((g) => g.id)).toEqual(['latke', 'spin', 'catch']);
    expect(look.games[0]).toMatchObject({ href: '/he/holiday-arcade?g=latke', title: 'holiday.arcade.latke.title', cover: '/holidays/arcade/bg-latke.webp' });
    expect(look).toMatchObject({ opensOn: null, daysLeft: null, countdown: null, soonHref: null });
  });

  it('given Christmas is only announced, then the look has no link and says when it opens', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12));
    wear('holiday-christmas', 'holiday-preview');
    const look = renderHook(() => useHolidayLook('en', t)).result.current!;
    expect(look).toMatchObject({ key: 'christmas', live: false, href: null, bg: 'bg-neo-holiday-red' });
    expect(look.chip).toContain('holiday.home.opens');
    expect(look).toMatchObject({ opensOn: '2026-12-13', daysLeft: 10, countdown: 'holiday.home.daysLeft{"count":10}' });
    expect(look.games.map((g) => g.id)).toEqual(['presents', 'splat', 'dash']);
    expect(look.games.every((g) => g.href === null)).toBe(true);
  });

  it('given Christmas opens tomorrow, then the countdown says tomorrow', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 12, 12));
    wear('holiday-christmas', 'holiday-preview');
    const look = renderHook(() => useHolidayLook('en', t)).result.current!;
    expect(look).toMatchObject({ daysLeft: 1, countdown: 'holiday.home.tomorrow' });
  });
});
