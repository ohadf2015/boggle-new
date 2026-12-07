import { describe, it, expect } from 'vitest';
import { countActiveFreeSeats, type FreeCapSeat } from '@/lib/education/teacherPlanGate';

const NOW = Date.parse('2026-12-07T00:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

function guest(over: Partial<FreeCapSeat> = {}): FreeCapSeat {
  return {
    anonymous: true,
    isRehearsal: false,
    joinedAt: new Date(NOW - 20 * DAY).toISOString(),
    lastPlayedAt: null,
    ...over,
  };
}

describe('countActiveFreeSeats', () => {
  it('excludes an anonymous guest who never played and joined more than 14 days ago', () => {
    expect(countActiveFreeSeats([guest()], NOW)).toBe(0);
  });

  it('excludes an anonymous guest whose last play and join are both older than 14 days', () => {
    expect(
      countActiveFreeSeats([guest({ lastPlayedAt: new Date(NOW - 15 * DAY).toISOString() })], NOW),
    ).toBe(0);
  });

  it('counts an anonymous guest who joined in the last 14 days', () => {
    expect(countActiveFreeSeats([guest({ joinedAt: new Date(NOW - 2 * DAY).toISOString() })], NOW)).toBe(1);
  });

  it('counts an anonymous guest who played in the last 14 days even if they joined earlier', () => {
    expect(
      countActiveFreeSeats([guest({ lastPlayedAt: new Date(NOW - 1 * DAY).toISOString() })], NOW),
    ).toBe(1);
  });

  it('keeps a named student who has been idle, the same as today', () => {
    expect(
      countActiveFreeSeats(
        [guest({ anonymous: false, joinedAt: new Date(NOW - 40 * DAY).toISOString(), lastPlayedAt: null })],
        NOW,
      ),
    ).toBe(1);
  });

  it('keeps a rehearsal seat, the same as the cap counts it today', () => {
    expect(
      countActiveFreeSeats(
        [guest({ isRehearsal: true, joinedAt: new Date(NOW - 40 * DAY).toISOString() })],
        NOW,
      ),
    ).toBe(1);
  });

  it('does not count the teacher previewing their own class', () => {
    expect(countActiveFreeSeats([guest({ isTeacher: true, anonymous: false })], NOW)).toBe(0);
  });
});
