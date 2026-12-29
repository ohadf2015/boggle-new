import { beforeEach, describe, expect, it } from 'vitest';
import { isWeekBest, markDaily, playedBlastToday } from '../dailyMark';

beforeEach(() => localStorage.clear());

describe('the daily on this phone', () => {
  it('knows whether today\'s Blast 3D is done', () => {
    markDaily('2026-12-29', 'rarest');
    expect(playedBlastToday('2026-12-29')).toBe(false);
    markDaily('2026-12-29', 'run');
    expect(playedBlastToday('2026-12-29')).toBe(true);
    expect(playedBlastToday('2026-12-30')).toBe(false);
  });

  it('calls a score the best of the week only when it beats another day', () => {
    expect(isWeekBest('2026-12-20', 2000)).toBe(false);
    expect(isWeekBest('2026-12-28', 500)).toBe(false);
    expect(isWeekBest('2026-12-29', 700)).toBe(true);
    // Opening the result again says the same.
    expect(isWeekBest('2026-12-29', 700)).toBe(true);
    expect(isWeekBest('2026-12-30', 700)).toBe(false);
  });
});
