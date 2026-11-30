import { describe, it, expect } from 'vitest';
import { LIVE_LESSON_ROSTER_CEILING, seatVerdict } from '../liveLessonSeats';
import { FREE_TIER_LIMITS } from '../freeTierLimits';

const LIMIT = FREE_TIER_LIMITS.studentsPerClass;

describe('seatVerdict', () => {
  it('is open under the cap, live or not', () => {
    expect(seatVerdict(LIMIT - 1, LIMIT, false)).toBe('open');
    expect(seatVerdict(LIMIT - 1, LIMIT, true)).toBe('open');
  });

  it('is open for Pro (no limit)', () => {
    expect(seatVerdict(500, null, false)).toBe('open');
  });

  it('refuses a full roster outside a live game', () => {
    expect(seatVerdict(LIMIT, LIMIT, false)).toBe('full');
  });

  it('admits past the cap during a live game, up to the ceiling', () => {
    expect(seatVerdict(LIMIT, LIMIT, true)).toBe('live_overflow');
    expect(seatVerdict(LIVE_LESSON_ROSTER_CEILING - 1, LIMIT, true)).toBe('live_overflow');
    expect(seatVerdict(LIVE_LESSON_ROSTER_CEILING, LIMIT, true)).toBe('full');
  });

  it('keeps the SQL ceiling in step (migration 20261130120000)', () => {
    expect(LIVE_LESSON_ROSTER_CEILING).toBe(100);
  });
});
