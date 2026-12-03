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

const track = vi.mocked(trackLandingCtaClick);
const t = (key: string, params: Record<string, string | number> = {}) => `${key}${Object.keys(params).length ? JSON.stringify(params) : ''}`;
const DAY = '2026-12-03';

function renderPoster(overrides: Partial<React.ComponentProps<typeof EventPoster>> = {}) {
  return render(
    <EventPoster launch="pull" lang="en" t={t} animate={false} day={DAY} streak={0} streakLoading={false} atRisk={false} cleared={false} chip={<span data-testid="chip" />} peek={<span data-testid="peek" />} {...overrides} />,
  );
}

describe('EventPoster (pull tab variant)', () => {
  beforeEach(() => {
    push.mockClear();
    track.mockClear();
    sessionStorage.clear();
    document.documentElement.className = '';
    __resetHolidayStore();
  });

  it('given today, then the poster wears the day theme and shows the puzzle number', () => {
    renderPoster();
    const hero = screen.getByTestId('hp-hero');
    const theme = pickEventTheme(DAY);
    expect(hero.getAttribute('data-theme')).toBe(theme.id);
    expect(hero.className).toContain(theme.bg);
    expect(screen.getByTestId('hp-event-number').textContent).toContain(String(getPuzzleNumber(DAY)));
    expect(screen.getByTestId('hp-event-mascot').getAttribute('src')).toBe(theme.art);
  });

  it('given no day yet, then nothing day-specific is painted', () => {
    renderPoster({ day: null });
    expect(screen.getByTestId('hp-hero').getAttribute('data-theme')).toBe('pending');
    expect(screen.queryByTestId('hp-event-mascot')).toBeNull();
    expect(screen.getByTestId('hp-event-number').textContent).toBe('');
  });

  it('given an unplayed day, then the one primary action is the pull tab', () => {
    renderPoster();
    const primaries = document.querySelectorAll('[data-hero-primary]');
    expect(primaries).toHaveLength(1);
    expect(primaries[0]).toBe(screen.getByTestId('hp-event-handle'));
    expect(primaries[0].tagName).toBe('BUTTON');
  });

  it('given the played state is still resolving, then the track holds no action', () => {
    renderPoster({ cleared: null });
    expect(screen.getByTestId('hp-event-track').getAttribute('data-state')).toBe('pending');
    expect(document.querySelectorAll('[data-hero-primary]')).toHaveLength(0);
  });

  it('given Enter on the tab with motion off, then it opens the daily world at once and leaves the costume note', () => {
    renderPoster();
    fireEvent.keyDown(screen.getByTestId('hp-event-handle'), { key: 'Enter' });
    expect(push).toHaveBeenCalledWith('/en/daily');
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
    expect(push).toHaveBeenCalledWith('/en/daily');
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'tap' }));
    vi.useRealTimers();
  });

  it('given today is played, then the primary is a link back to the day and the countdown shows', () => {
    renderPoster({ cleared: true, streak: 6 });
    const primaries = document.querySelectorAll('[data-hero-primary]');
    expect(primaries).toHaveLength(1);
    expect(primaries[0].getAttribute('href')).toBe('/en/daily');
    expect(primaries[0].textContent).toContain('homePlay.event.doneCta');
    expect(screen.getByTestId('hp-event-next').textContent).toContain('homePlay.event.nextIn');
    expect(screen.queryByTestId('hp-event-handle')).toBeNull();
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

  it('given a live holiday, then the poster carries one holiday tag into the hub and both holiday costumes wait behind the page class', () => {
    document.documentElement.className = 'holiday-hanukkah holiday-live';
    __resetHolidayStore();
    renderPoster();
    const tag = screen.getByTestId('hp-event-holiday');
    expect(tag.tagName).toBe('A');
    expect(tag.getAttribute('href')).toBe('/en/holiday-arcade');
    expect(tag.textContent).toContain('holiday.event.hanukkah.title');
    expect(screen.getByTestId('hp-event-mascot').className).toContain('holiday-mascot-default');
    expect(document.querySelector('img.holiday-mascot-hanukkah')?.getAttribute('loading')).toBe('lazy');
    expect(document.querySelector('img.holiday-mascot-christmas')?.getAttribute('loading')).toBe('lazy');
  });

  it('given an announced holiday, then the tag is not a link', () => {
    document.documentElement.className = 'holiday-christmas holiday-preview';
    __resetHolidayStore();
    renderPoster();
    expect(screen.getByTestId('hp-event-holiday').tagName).toBe('P');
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
});

describe('EventPoster (slingshot)', () => {
  const sling = (overrides: Partial<React.ComponentProps<typeof EventPoster>> = {}) => renderPoster({ launch: 'sling', ...overrides });
  const touch = (type: string, y: number, pointerType = 'touch') => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(e, { pointerId: 1, pointerType, clientX: 100, clientY: y, button: 0 });
    return e;
  };
  const pull = (dy: number, pointerType = 'touch') => {
    const pad = screen.getByTestId('hp-event-sling');
    act(() => {
      pad.dispatchEvent(touch('pointerdown', 300, pointerType));
      pad.dispatchEvent(touch('pointermove', 300 + dy / 2, pointerType));
      pad.dispatchEvent(touch('pointermove', 300 + dy, pointerType));
      pad.dispatchEvent(touch('pointerup', 300 + dy, pointerType));
    });
  };

  beforeEach(() => {
    push.mockClear();
    track.mockClear();
    haptic.selection.mockClear();
    sessionStorage.clear();
    localStorage.clear();
    document.documentElement.className = '';
    __resetHolidayStore();
  });

  it('given an unplayed day, then the one primary action is a plain play button and there is no pull tab', () => {
    sling();
    const primaries = document.querySelectorAll('[data-hero-primary]');
    expect(primaries).toHaveLength(1);
    expect(primaries[0]).toBe(screen.getByTestId('hp-event-launch'));
    expect(primaries[0].textContent).toContain('homePlay.event.play');
    expect(screen.queryByTestId('hp-event-handle')).toBeNull();
  });

  it('given a streak at risk, then the button says what playing saves', () => {
    sling({ streak: 6, atRisk: true });
    expect(screen.getByTestId('hp-event-launch').textContent).toContain('homePlay.event.playRisk');
  });

  it('given motion is off, then the button opens the daily world at once with the costume note', () => {
    sling();
    fireEvent.click(screen.getByTestId('hp-event-launch'), { detail: 1 });
    expect(push).toHaveBeenCalledWith('/en/daily');
    expect(takeWorldArrival()?.art).toBe(pickEventTheme(DAY).art);
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'tap', launch: 'sling' }));
  });

  it('given motion is on, then the mascot flies, the screen wipes and the world opens within 900ms', () => {
    vi.useFakeTimers();
    sling({ animate: true });
    fireEvent.click(screen.getByTestId('hp-event-launch'));
    expect(screen.getByTestId('hp-hero').getAttribute('data-stage')).toBe('fly');
    expect(push).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(500));
    expect(screen.getByTestId('hp-hero').getAttribute('data-stage')).toBe('leave');
    act(() => void vi.advanceTimersByTime(399));
    expect(push).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('given a tap during the flight, then it skips straight to the world, once', () => {
    vi.useFakeTimers();
    sling({ animate: true });
    fireEvent.click(screen.getByTestId('hp-event-launch'));
    fireEvent.pointerDown(screen.getByTestId('hp-hero'));
    expect(push).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(2000));
    expect(push).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('given a finger pulls the mascot down and lets go, then it launches, with ticks on the way', () => {
    sling();
    pull(120);
    expect(haptic.selection).toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith('/en/daily');
    expect(track).toHaveBeenCalledWith('home_daily_open', expect.objectContaining({ via: 'sling' }));
  });

  it('given a short pull, then it snaps back and nothing opens', () => {
    sling({ animate: true });
    pull(14);
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByTestId('hp-hero').getAttribute('data-stage')).toBe('idle');
    expect(screen.getByTestId('hp-hero').style.getPropertyValue('--pull')).toBe('0');
  });

  it('given a plain tap on the mascot, then it launches too', () => {
    sling();
    pull(0);
    expect(push).toHaveBeenCalledWith('/en/daily');
  });

  it('given a mouse, then the mascot is not a slingshot', () => {
    sling();
    pull(120, 'mouse');
    expect(push).not.toHaveBeenCalled();
  });

  it('teaches the pull once: the hint shows until the first launch and never again', () => {
    const first = sling();
    expect(screen.getByTestId('hp-event-hint').textContent).toContain('homePlay.event.slingHint');
    fireEvent.click(screen.getByTestId('hp-event-launch'));
    first.unmount();
    sling();
    expect(screen.queryByTestId('hp-event-hint')).toBeNull();
  });

  it('given the day is cleared or still resolving, then there is nothing to sling', () => {
    const a = sling({ cleared: true });
    expect(screen.queryByTestId('hp-event-launch')).toBeNull();
    expect(screen.queryByTestId('hp-event-hint')).toBeNull();
    a.unmount();
    sling({ cleared: null });
    expect(document.querySelectorAll('[data-hero-primary]')).toHaveLength(0);
  });
});
