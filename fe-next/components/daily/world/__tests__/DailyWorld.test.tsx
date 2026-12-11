import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

const haptic = vi.hoisted(() => ({ success: vi.fn(), tap: vi.fn(), selection: vi.fn() }));
const sound = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useHaptics', () => ({ useHaptics: () => haptic }));
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => ({ playSound: sound }) }));

import { DailyWorld, type WorldMode } from '../DailyWorld';
import { leaveForWorld } from '../arrival';
import { pickEventTheme } from '@/components/home-preview/event/eventThemes';
import { __resetHolidayStore } from '@/lib/holidays/holidayDom';

const t = (key: string, params: Record<string, string | number> = {}) => `${key}${Object.keys(params).length ? JSON.stringify(params) : ''}`;
const DAY = '2026-12-03';
const play = vi.fn();
const mode = (id: WorldMode['id'], accent: WorldMode['accent'], state: WorldMode['state'], extra: Partial<WorldMode> = {}): WorldMode => ({
  id, accent, state, title: `T-${id}`, art: `/daily/modes/${id}.webp`, optional: false, score: null, busy: false, onPlay: () => play(id), ...extra,
});
const MODES = [
  mode('word-wheel', 'yellow', 'done', { score: '412' }),
  mode('word-hunt', 'orange', 'next'),
  mode('connections', 'purple', 'todo', { optional: true }),
];

function renderWorld(overrides: Partial<React.ComponentProps<typeof DailyWorld>> = {}) {
  return render(
    <DailyWorld lang="en" t={t} animate={false} day={DAY} ready modes={MODES} streak={{ loading: false, current: 4, nextChest: { days: 7, coins: 60 } }} progress={{ done: 1, total: 2 }} {...overrides} />,
  );
}

describe('DailyWorld', () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.className = '';
    __resetHolidayStore();
    haptic.success.mockClear();
    sound.mockClear();
    play.mockClear();
  });

  it('given today\'s games, then each is one island with its name and art, in play order, ending at the day prize', () => {
    renderWorld();
    const stops = screen.getAllByTestId('world-stop');
    expect(stops.map((s) => s.getAttribute('data-stop'))).toEqual(['word-wheel', 'word-hunt', 'connections', 'prize']);
    expect(stops[0].textContent).toContain('T-word-wheel');
    expect(stops[0].querySelector('img[src="/daily/modes/word-wheel.webp"]')).not.toBeNull();
    expect(stops[3].textContent).toContain('daily.todayChest.title');
  });

  it('given three games, then the trail has one spot per stop, each in its own place, and no empty stop', () => {
    const { container } = renderWorld();
    const spots = screen.getAllByTestId('world-stop').map((s) => `${s.style.getPropertyValue('--x')},${s.style.getPropertyValue('--y')}`);
    expect(new Set(spots).size).toBe(4);
    for (const path of container.querySelectorAll('svg path.stroke-neo-cream')) {
      expect((path.getAttribute('d') ?? '').split(' C ').length).toBe(4);
    }
  });

  it('given a played game with a known score, then its island shows done and the score; bonus games are tagged', () => {
    renderWorld();
    const wheel = screen.getByTestId('compact-row-yellow');
    expect(wheel.getAttribute('data-state')).toBe('done');
    expect(within(wheel).getByTestId('yellow-done-badge')).toBeTruthy();
    expect(wheel.textContent).toContain('412');
    expect(screen.getAllByText('daily.hub.bonusTag')).toHaveLength(1);
  });

  it('given the next unplayed game, then the mascot stands on it in the day costume and the one button names it', () => {
    renderWorld();
    const next = screen.getAllByTestId('world-stop')[1];
    expect(within(next).getByTestId('world-mascot').getAttribute('src')).toBe(pickEventTheme(DAY).art);
    const button = screen.getByTestId('quest-card-word-hunt');
    expect(button.textContent).toContain('daily.world.play{"mode":"T-word-hunt"}');
    expect(document.querySelectorAll('[data-hero-primary]')).toHaveLength(1);
    fireEvent.click(button);
    expect(play).toHaveBeenCalledWith('word-hunt');
  });

  it('given any island, then tapping it opens that game, and every game is listed exactly once', () => {
    renderWorld();
    fireEvent.click(within(screen.getByTestId('compact-row-purple')).getByRole('button'));
    expect(play).toHaveBeenCalledWith('connections');
    for (const id of ['word-wheel', 'word-hunt', 'connections']) expect(document.querySelectorAll(`[data-mode="${id}"]`)).toHaveLength(1);
  });

  it('given played state is not resolved, then no island claims a state and the dock holds no action', () => {
    renderWorld({ ready: false });
    expect(screen.getAllByTestId('world-stop').every((s) => s.getAttribute('data-state') === 'pending')).toBe(true);
    expect(screen.queryByTestId('world-mascot')).toBeNull();
    expect(screen.getByTestId('world-dock').getAttribute('data-state')).toBe('pending');
  });

  it('given a lost hunt, then the action is a retry and says so', () => {
    renderWorld({ modes: [MODES[0], mode('word-hunt', 'orange', 'lost'), MODES[2]] });
    expect(screen.getByTestId('lost-badge').className).toContain('bg-neo-pink');
    expect(screen.getByTestId('quest-card-word-hunt').textContent).toContain('daily.world.retry');
  });

  it('given every game is done, then the mascot stands at the prize and no play action remains', () => {
    renderWorld({ modes: MODES.map((m) => ({ ...m, state: 'done' as const })), progress: { done: 2, total: 2 } });
    expect(within(screen.getAllByTestId('world-stop')[3]).getByTestId('world-mascot')).toBeTruthy();
    expect(screen.getByTestId('world-dock').getAttribute('data-state')).toBe('cleared');
  });

  it('shows progress, the reset countdown and the streak with its real next chest as small chips', () => {
    renderWorld();
    expect(screen.getByTestId('daily-missions-header').textContent).toContain('1/2');
    expect(screen.getByTestId('world-streak').textContent).toContain('daily.world.nextChest{"day":7,"coins":60}');
  });

  it('given the streak is unknown, then no streak chip is guessed', () => {
    renderWorld({ streak: { loading: true, current: 0, nextChest: null } });
    expect(screen.queryByTestId('world-streak')).toBeNull();
  });

  it('given a fresh note from the home poster, then the mascot lands in the poster costume with a buzz and a cheer', () => {
    vi.useFakeTimers();
    leaveForWorld({ art: '/mascot/event/pirate.webp', bg: 'bg-neo-orange' });
    renderWorld({ animate: true });
    expect(screen.getByTestId('daily-world').getAttribute('data-arrival')).toBe('landing');
    expect(screen.getByTestId('world-mascot').getAttribute('src')).toBe('/mascot/event/pirate.webp');
    expect(screen.getByTestId('world-cover').className).toContain('bg-neo-orange');
    vi.advanceTimersByTime(1200);
    expect(haptic.success).toHaveBeenCalledTimes(1);
    expect(sound).toHaveBeenCalledWith('mascotCheer', expect.objectContaining({ requiresGameActive: false }));
    vi.useRealTimers();
  });

  it('given motion is off, then the note is used up but nothing plays', () => {
    leaveForWorld({ art: '/mascot/event/pirate.webp', bg: 'bg-neo-orange' });
    renderWorld({ animate: false });
    expect(screen.getByTestId('daily-world').getAttribute('data-arrival')).toBe('none');
    expect(screen.queryByTestId('world-cover')).toBeNull();
    expect(sessionStorage.getItem('lexiclash:world-arrival')).toBeNull();
  });

  it('given a live holiday, then the mascot wears it and one gift stop opens the holiday hub', () => {
    document.documentElement.className = 'holiday-christmas holiday-live';
    __resetHolidayStore();
    renderWorld();
    expect(screen.getByTestId('world-mascot').getAttribute('src')).toBe('/holidays/m-christmas.webp');
    const gift = screen.getByTestId('world-holiday');
    expect(gift.getAttribute('href')).toBe('/en/holiday-arcade');
    expect(gift.textContent).toContain('holiday.event.christmas.title');
    expect(document.querySelectorAll('[data-hero-primary]')).toHaveLength(1);
  });

  it('given an announced holiday, then the gift stop is not a link and says when it opens', () => {
    document.documentElement.className = 'holiday-hanukkah holiday-preview';
    __resetHolidayStore();
    renderWorld();
    const gift = screen.getByTestId('world-holiday');
    expect(gift.tagName).toBe('P');
    expect(gift.textContent).toContain('holiday.home.opens');
  });

  it('given no holiday, then the map has no holiday stop', () => {
    renderWorld();
    expect(screen.queryByTestId('world-holiday')).toBeNull();
  });
});
