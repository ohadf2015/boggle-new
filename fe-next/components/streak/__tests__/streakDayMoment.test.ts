import { describe, it, expect } from 'vitest';
import { streakDayToCelebrate, type StreakDaySnapshot } from '../streakDayMoment';

const TODAY = '2026-11-29';
const snap = (over: Partial<StreakDaySnapshot> = {}): StreakDaySnapshot => ({
  loading: false,
  isGuest: true,
  current: 3,
  playedToday: false,
  ...over,
});

describe('streakDayToCelebrate', () => {
  it('celebrates when today flips to played after the screen was showing it unplayed', () => {
    expect(streakDayToCelebrate(snap({ current: 3 }), snap({ current: 4, playedToday: true }), TODAY)).toBe(4);
  });

  it('celebrates the very first day of a streak', () => {
    expect(streakDayToCelebrate(snap({ current: 0 }), snap({ current: 1, playedToday: true }), TODAY)).toBe(1);
  });

  it('stays quiet when the page opens with today already played', () => {
    expect(streakDayToCelebrate(snap({ loading: true, current: 0 }), snap({ current: 4, playedToday: true }), TODAY)).toBeNull();
    expect(streakDayToCelebrate(null, snap({ current: 4, playedToday: true }), TODAY)).toBeNull();
  });

  it('stays quiet while the streak is still loading', () => {
    expect(streakDayToCelebrate(snap(), snap({ loading: true, playedToday: true, current: 4 }), TODAY)).toBeNull();
  });

  it('stays quiet when a guest signs in (two different streaks, not a new day)', () => {
    expect(
      streakDayToCelebrate(snap({ isGuest: true }), snap({ isGuest: false, current: 9, playedToday: true }), TODAY),
    ).toBeNull();
  });

  it('leaves 7+ day milestones to the milestone cheer', () => {
    expect(streakDayToCelebrate(snap({ current: 6 }), snap({ current: 7, playedToday: true }), TODAY)).toBeNull();
    expect(streakDayToCelebrate(snap({ current: 29 }), snap({ current: 30, playedToday: true }), TODAY)).toBeNull();
  });

  it('still celebrates the small milestone days the cheer skips', () => {
    expect(streakDayToCelebrate(snap({ current: 2 }), snap({ current: 3, playedToday: true }), TODAY)).toBe(3);
  });
});
