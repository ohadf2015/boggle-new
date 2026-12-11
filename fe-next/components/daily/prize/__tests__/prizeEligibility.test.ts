import { describe, it, expect } from 'vitest';
import type { DailyModePlayState } from '@/lib/dailyModes';
import { finishingClearsDay, prizeToPop } from '../prizeEligibility';

const none: DailyModePlayState = { wordWheel: 'new', wordHunt: 'new', connections: false };
const two: DailyModePlayState = { ...none, wordWheel: 'played', wordHunt: 'won' };
const all: DailyModePlayState = { ...two, connections: true };

describe('prizeToPop', () => {
  it('pops the day-clear box on the results of the second required quest', () => {
    expect(prizeToPop(two, 'word-hunt')).toBe('clear');
    expect(prizeToPop(two, 'word-wheel')).toBe('clear');
  });
  it('pops nothing after only one required quest', () => {
    expect(prizeToPop({ ...none, wordWheel: 'played' }, 'word-wheel')).toBeNull();
  });
  it('Connections, the one bonus, finishes a perfect day without Word Tower', () => {
    expect(prizeToPop(all, 'connections')).toBe('perfect');
  });
  it('the perfect-day box no longer waits on Word Tower', () => {
    expect(prizeToPop(all, 'word-hunt')).toBe('perfect');
  });
});

describe('finishingClearsDay', () => {
  it('is true for the last required quest still open', () => {
    expect(finishingClearsDay({ ...none, wordWheel: 'played' }, 'word-hunt')).toBe(true);
  });
  it('is false with both still open, for bonuses, and once cleared', () => {
    expect(finishingClearsDay(none, 'word-wheel')).toBe(false);
    expect(finishingClearsDay({ ...none, wordWheel: 'played' }, 'connections')).toBe(false);
    expect(finishingClearsDay(two, 'word-hunt')).toBe(false);
  });
});
