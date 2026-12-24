import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import type { StreakView } from '@/hooks/useStreakView';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'en',
    dir: 'ltr',
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}:${Object.values(params).join(',')}` : key,
  }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/hooks/useReducedEffects', () => ({ useReducedEffects: () => [false, vi.fn()] }));
vi.mock('@/utils/dailyChallenge/dateUtils', () => ({ getDailyChallengeDate: () => '2026-11-29' }));

let view: StreakView;
vi.mock('@/hooks/useStreakView', () => ({ useStreakView: () => view }));

import { trackGrowthEvent } from '@/utils/growthTracking';
import { StreakDayWatcher, STREAK_DAY_MOMENT_MS } from '../StreakDayWatcher';

const base = (over: Partial<StreakView>): StreakView => ({
  loading: false,
  isGuest: true,
  current: 2,
  playedToday: false,
  atRisk: true,
  freezes: 0,
  week: [],
  milestone: null,
  freezeSaved: null,
  refresh: () => {},
  ...over,
});

describe('StreakDayWatcher', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    localStorage.clear();
  });
  afterEach(() => vi.useRealTimers());

  it('Given today was unplayed, when a game finishes and the streak moves, shows the new day and tomorrow’s target once', () => {
    view = base({ current: 2 });
    const { rerender } = render(<StreakDayWatcher />);
    expect(screen.queryByTestId('streak-day-moment')).toBeNull();

    view = base({ current: 3, playedToday: true, atRisk: false });
    rerender(<StreakDayWatcher />);
    act(() => vi.advanceTimersByTime(2100));
    const moment = screen.getByTestId('streak-day-moment');
    expect(moment).toHaveTextContent('dailyStreak.dayMoment.extended:3');
    expect(moment).toHaveTextContent('dailyStreak.dayMoment.tomorrow:4');
    // The top of a results screen is the score and rank the player just earned.
    expect(moment.style.top).toBe('');
    expect(moment.className).toMatch(/(^| )bottom-\[/);
    expect(moment).toHaveClass('[body:has([data-results-next-bar])_&]:bottom-[calc(var(--admob-banner-height,0px)+216px)]');
    expect(trackGrowthEvent).toHaveBeenCalledWith('streak_day_moment_shown', { streak: 3, guest: true });

    act(() => vi.advanceTimersByTime(STREAK_DAY_MOMENT_MS));
    expect(screen.queryByTestId('streak-day-moment')).toBeNull();
  });

  it('says a streak started on day one', () => {
    view = base({ current: 0, atRisk: false });
    const { rerender } = render(<StreakDayWatcher />);
    view = base({ current: 1, playedToday: true, atRisk: false });
    rerender(<StreakDayWatcher />);
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByTestId('streak-day-moment')).toHaveTextContent('dailyStreak.dayMoment.started');
  });

  it('never repeats on the same day, even after a reload', () => {
    view = base({ current: 2 });
    const first = render(<StreakDayWatcher />);
    view = base({ current: 3, playedToday: true });
    first.rerender(<StreakDayWatcher />);
    act(() => vi.advanceTimersByTime(2100));
    first.unmount();

    view = base({ current: 2 });
    const second = render(<StreakDayWatcher />);
    view = base({ current: 3, playedToday: true });
    second.rerender(<StreakDayWatcher />);
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.queryByTestId('streak-day-moment')).toBeNull();
  });

  it('stays quiet when the page opens with today already played', () => {
    view = base({ loading: true });
    const { rerender } = render(<StreakDayWatcher />);
    view = base({ current: 5, playedToday: true });
    rerender(<StreakDayWatcher />);
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.queryByTestId('streak-day-moment')).toBeNull();
  });

  it('dismisses on tap', () => {
    view = base({ current: 2 });
    const { rerender } = render(<StreakDayWatcher />);
    view = base({ current: 3, playedToday: true });
    rerender(<StreakDayWatcher />);
    act(() => vi.advanceTimersByTime(2100));
    fireEvent.click(screen.getByTestId('streak-day-moment'));
    expect(screen.queryByTestId('streak-day-moment')).toBeNull();
  });
});
