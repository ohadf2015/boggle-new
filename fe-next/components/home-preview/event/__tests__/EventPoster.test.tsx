import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, prefetch: vi.fn() }) }));
vi.mock('@/utils/growthTracking', () => ({ trackLandingCtaClick: vi.fn() }));
const haptic = vi.hoisted(() => ({ tap: vi.fn(), success: vi.fn(), selection: vi.fn(), triggerCustom: vi.fn() }));
vi.mock('@/hooks/useHaptics', () => ({ useHaptics: () => haptic }));
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => ({ playSound: vi.fn() }) }));

import { EventPoster } from '../EventPoster';
import { pickEventTheme } from '../eventThemes';
import { __resetHolidayStore } from '@/lib/holidays/holidayDom';
import { takeWorldArrival } from '@/components/daily/world/arrival';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { getPuzzleNumber } from '@/utils/dailyChallenge/dateUtils';
import { SLIDE_WORDS } from '../slideWords';

const track = vi.mocked(trackLandingCtaClick);
const t = (key: string, params: Record<string, string | number> = {}) => `${key}${Object.keys(params).length ? JSON.stringify(params) : ''}`;
const DAY = '2026-12-03';

function renderPoster(overrides: Partial<React.ComponentProps<typeof EventPoster>> = {}) {
  return render(
    <EventPoster lang="en" t={t} animate={false} day={DAY} streak={0} streakLoading={false} atRisk={false} cleared={false} chip={<span data-testid="chip" />} peek={<span data-testid="peek" />} {...overrides} />,
  );
}

describe('EventPoster', () => {
  beforeEach(() => {
    push.mockClear();
    track.mockClear();
    sessionStorage.clear();
    document.documentElement.className = '';
    __resetHolidayStore();
  });

  it('given today, then the poster wears the day theme and no puzzle number', () => {
    renderPoster();
    const hero = screen.getByTestId('hp-hero');
    const theme = pickEventTheme(DAY);
    expect(hero.getAttribute('data-theme')).toBe(theme.id);
    expect(hero.className).toContain(theme.bg);
    expect(screen.queryByTestId('hp-event-number')).toBeNull();
    expect(screen.getByTestId('hp-hero').textContent).not.toContain(String(getPuzzleNumber(DAY)));
    expect(screen.getByTestId('hp-event-mascot').getAttribute('src')).toBe(theme.art);
  });

  it('given a teacher class bar, then it rides the top row (first on a phone)', () => {
    renderPoster({ top: <div data-testid="home-teacher-class-card" /> });
    const slot = screen.getByTestId('hp-event-top');
    expect(slot.contains(screen.getByTestId('home-teacher-class-card'))).toBe(true);
    expect(slot.className).toContain('order-first');
    expect(slot.className).toContain('empty:hidden');
    expect(slot.parentElement?.contains(screen.getByTestId('chip'))).toBe(true);
  });

  it('given no top content, then no top slot is drawn', () => {
    renderPoster();
    expect(screen.queryByTestId('hp-event-top')).toBeNull();
  });

  it('given no day yet, then nothing day-specific is painted', () => {
    renderPoster({ day: null });
    expect(screen.getByTestId('hp-hero').getAttribute('data-theme')).toBe('pending');
    expect(screen.queryByTestId('hp-event-mascot')).toBeNull();
  });

  it('given an unplayed day, then phones get the slider and desktop gets a plain button', () => {
    renderPoster();
    const handle = screen.getByTestId('hp-event-handle');
    expect(screen.getByTestId('hp-event-track').className).toContain('lg:hidden');
    const button = screen.getByTestId('hp-event-launch');
    expect(button.className).toContain('hidden');
    expect(button.className).toContain('lg:flex');
    expect([...document.querySelectorAll('[data-hero-primary]')]).toEqual([handle, button]);
    expect(button.textContent).toContain('homePlay.event.play');
  });

  it('given the server render, then home already carries a real link to the daily', () => {
    renderPoster({ cleared: null });
    expect(screen.getByTestId('hp-event-launch').getAttribute('href')).toBe('/en/daily?from=home');
  });

  it('given a click on the desktop button, then the daily world opens', () => {
    renderPoster();
    fireEvent.click(screen.getByTestId('hp-event-launch'), { detail: 1 });
    expect(push).toHaveBeenCalledWith('/en/daily?from=home');
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'tap' }));
  });

  it('given a slide to the end, then it opens as a drag', () => {
    renderPoster();
    const track_ = screen.getByTestId('hp-event-track');
    const handle = screen.getByTestId('hp-event-handle');
    Object.defineProperty(track_, 'clientWidth', { value: 360 });
    Object.defineProperty(handle, 'offsetWidth', { value: 84 });
    fireEvent.pointerDown(handle, { pointerId: 1, clientX: 20 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 320 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 320 });
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'drag' }));
  });

  it('given the played state is still resolving, then the track holds no action', () => {
    renderPoster({ cleared: null });
    expect(screen.getByTestId('hp-event-track').getAttribute('data-state')).toBe('pending');
    expect(screen.queryByTestId('hp-event-handle')).toBeNull();
  });

  it('given Enter on the tab with motion off, then it opens the daily world at once and leaves the costume note', () => {
    renderPoster();
    fireEvent.keyDown(screen.getByTestId('hp-event-handle'), { key: 'Enter' });
    expect(push).toHaveBeenCalledWith('/en/daily?from=home');
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'key', theme: pickEventTheme(DAY).id }));
    expect(JSON.parse(sessionStorage.getItem('lexiclash:world-arrival') ?? '{}').art).toBe(pickEventTheme(DAY).art);
  });

  it('given a tap on the tab with motion on, then it opens after the pull has played', () => {
    vi.useFakeTimers();
    renderPoster({ animate: true });
    const handle = screen.getByTestId('hp-event-handle');
    fireEvent.pointerDown(handle, { pointerId: 1, clientX: 20 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 20 });
    expect(push).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(2500));
    expect(push).toHaveBeenCalledWith('/en/daily?from=home');
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'tap' }));
    vi.useRealTimers();
  });

  it('given today is played, then it is still the slide (a done day opens the daily page by sliding) and the countdown shows', () => {
    renderPoster({ cleared: true, streak: 6 });
    const handle = screen.getByTestId('hp-event-handle');
    const launch = screen.getByTestId('hp-event-launch');
    expect([...document.querySelectorAll('[data-hero-primary]')]).toEqual([handle, launch]);
    expect(launch.getAttribute('href')).toBe('/en/daily?from=home');
    expect(launch.textContent).toContain('homePlay.event.doneCta');
    expect(screen.queryByTestId('hp-event-done')).toBeNull();
    expect(screen.getByTestId('hp-event-next').textContent).toContain('homePlay.event.nextIn');
  });

  it('given a visit, then the slide spells one of the real words for the language, not puzzle letters', () => {
    renderPoster();
    const tiles = screen.getByTestId('hp-hero').querySelectorAll('[data-testid="hp-event-tile"]');
    const word = [...tiles].map((el) => el.textContent).join('');
    const entry = SLIDE_WORDS.en.find((e) => e.word === word);
    expect(entry).toBeDefined();
    // Each tile wears its word's theme colors.
    const theme = (tiles[0] as HTMLElement).dataset.theme;
    expect(theme).toBe(entry?.theme);
    for (const tile of tiles) expect((tile as HTMLElement).style.backgroundColor).not.toBe('');
  });

  it('given a phone, then the mascot box scales with the room left so the slide fits, class bar or not', () => {
    renderPoster({ top: <div data-testid="home-teacher-class-card" /> });
    expect(screen.getByTestId('hp-event-stage').className).toContain('max-lg:[container-type:size]');
    expect(screen.getByTestId('hp-hero').className).not.toContain('h-auto');
  });

  it('given quick play, then it keeps the first-game funnel event and hands a new player to onboarding', () => {
    const onPlay = vi.fn();
    renderPoster({ onPlay });
    fireEvent.click(screen.getByTestId('hp-play-now'));
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('fresh_hero_play', { opens_ftue: true });
    expect(screen.getByTestId('hp-play-friends').getAttribute('href')).toBe('/en/multiplayer?autoCreate=true');
  });

  it('given a streak, then the tag wears a flame that grows with the tier and worries at risk', () => {
    const { unmount } = renderPoster({ streak: 2 });
    const small = screen.getByTestId('hp-event-streak');
    expect(small.getAttribute('data-tier')).toBe('ember');
    unmount();
    renderPoster({ streak: 15, atRisk: true });
    const big = screen.getByTestId('hp-event-streak');
    expect(big.getAttribute('data-tier')).toBe('violet');
    expect(big.getAttribute('data-risk')).toBe('true');
    expect(Number(big.getAttribute('data-size'))).toBeGreaterThan(Number(small.getAttribute('data-size')));
  });

  it('given the streak is still loading or zero, then no flame is guessed', () => {
    renderPoster({ streakLoading: true, streak: 9 });
    expect(screen.queryByTestId('hp-event-streak')).toBeNull();
  });

  it('given the poster, then the chip and the board peek are the only extras it carries', () => {
    renderPoster();
    expect(screen.getByTestId('chip')).toBeTruthy();
    expect(screen.getByTestId('peek')).toBeTruthy();
  });

  it('given a live holiday, then the poster carries one arcade ticket into the hub and both holiday costumes wait behind the page class', () => {
    document.documentElement.className = 'holiday-hanukkah holiday-live';
    __resetHolidayStore();
    renderPoster();
    const tag = screen.getByTestId('hp-event-holiday');
    expect(tag.tagName).toBe('A');
    expect(tag.getAttribute('href')).toBe('/en/holiday-arcade');
    expect(tag.getAttribute('data-state')).toBe('open');
    expect(tag.textContent).toContain('holiday.arcade.hanukkah.title');
    expect(tag.textContent).toContain('holiday.home.play');
    expect(tag.querySelectorAll('img')).toHaveLength(3);
    expect(screen.getByTestId('hp-event-mascot').className).toContain('holiday-mascot-default');
    expect(document.querySelector('img.holiday-mascot-hanukkah')?.getAttribute('loading')).toBe('lazy');
    expect(document.querySelector('img.holiday-mascot-christmas')?.getAttribute('loading')).toBe('lazy');
  });

  it('given an announced holiday, then the ticket is locked and leads to the holiday page, not the closed arcade', () => {
    document.documentElement.className = 'holiday-christmas holiday-preview';
    __resetHolidayStore();
    renderPoster();
    const tag = screen.getByTestId('hp-event-holiday');
    expect(tag.getAttribute('data-state')).toBe('soon');
    expect(tag.getAttribute('href') ?? '').not.toContain('holiday-arcade');
    expect(tag.textContent).not.toContain('holiday.home.play');
  });

  it('given a holiday on the page class, then the ticket row is held from first paint (no jump when it fills)', () => {
    renderPoster();
    expect(screen.getByTestId('hp-event-ticket-slot').className).toMatch(/hidden h-\[52px\].*\[html\.holiday-live_&\]:block.*\[html\.holiday-preview_&\]:block/);
  });

  it('given no holiday, then there is no holiday tag', () => {
    renderPoster();
    expect(screen.queryByTestId('hp-event-holiday')).toBeNull();
  });

  it('given a holiday, then the note left for the world carries the holiday costume and colour', () => {
    document.documentElement.className = 'holiday-hanukkah holiday-live';
    __resetHolidayStore();
    renderPoster();
    fireEvent.keyDown(screen.getByTestId('hp-event-handle'), { key: 'Enter' });
    expect(takeWorldArrival()).toMatchObject({ art: '/holidays/m-hanukkah.webp', bg: 'bg-neo-holiday-blue' });
  });
  describe('nothing jumps while the home loads', () => {
    it('given a server-painted poster, then the mascot, tag and slide do not replay their entrance but keep their idle motion', () => {
      renderPoster({ animate: true, enter: false });
      expect(screen.getByTestId('hp-event-mascot').parentElement?.parentElement?.className).not.toMatch(/drop/);
      expect(screen.getByTestId('hp-event-track').className).not.toMatch(/rise/);
      expect(screen.getByTestId('hp-event-launch').className).not.toMatch(/rise/);
      const tag = screen.getByTestId('hp-event-tag').className;
      expect(tag).not.toMatch(/slab/);
      expect(tag).toMatch(/sway/);
      expect(screen.getByTestId('hp-event-mascot').className).toMatch(/float/);
    });

    it('given a client navigation to home, then the entrance plays', () => {
      renderPoster({ animate: true });
      expect(screen.getByTestId('hp-event-mascot').parentElement?.parentElement?.className).toMatch(/drop/);
      expect(screen.getByTestId('hp-event-track').className).toMatch(/rise/);
    });

    it('given a live holiday, then the arcade ticket sits in its held row at the row height', () => {
      document.documentElement.className = 'holiday-hanukkah holiday-live';
      __resetHolidayStore();
      renderPoster();
      const tag = screen.getByTestId('hp-event-holiday');
      expect(tag.parentElement).toBe(screen.getByTestId('hp-event-ticket-slot'));
      expect(tag.className).toContain('h-[52px]');
    });

    it('given a guest or member chip, then the tag column shrinks instead of wrapping the chip onto its own row on a phone', () => {
      renderPoster();
      const column = screen.getByTestId('hp-event-tag').parentElement!;
      expect(column.className).toContain('max-lg:flex-1');
      expect(column.className).toContain('min-w-0');
    });

    it('given a teacher class bar slot, then a bar-sized placeholder waits behind the page hint class and the bar has its own slot', () => {
      renderPoster({ top: <div data-testid="home-teacher-class-card" /> });
      const hold = screen.getByTestId('hp-event-top-hold');
      expect(hold.className).toContain('hidden');
      expect(hold.className).toContain('h-[54px]');
      expect(hold.className).toContain('[html.home-teacher-bar_&]:block');
      expect(hold.className).toContain('order-first');
      expect(screen.getByTestId('hp-event-top').contains(hold)).toBe(false);
    });
  });
});
