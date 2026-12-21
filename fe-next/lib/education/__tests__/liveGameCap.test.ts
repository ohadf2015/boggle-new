import { describe, it, expect, vi } from 'vitest';
import {
  LIVE_GAME_CAP,
  LIVE_GAME_METER_FROM,
  countClassGamesThisMonth,
  liveGameCapRefuses,
  liveGameCapView,
  monthStartUtcIso,
  nextMonthStartUtcIso,
} from '../liveGameCap';
import { FREE_TIER_LIMITS, PRO_LIMITS } from '../freeTierLimits';
import { REAL_CLASS_MIN_PLAYERS } from '../teacherUsagePrompt';

const DEC_21 = Date.parse('2026-12-21T10:00:00Z');

describe('free plan live class games', () => {
  it('is 15 a month on Free and unlimited on Pro', () => {
    expect(LIVE_GAME_CAP).toBe(15);
    expect(FREE_TIER_LIMITS.liveClassGamesPerMonth).toBe(15);
    expect(PRO_LIMITS.liveClassGamesPerMonth).toBeNull();
  });

  it('counts by calendar month in UTC and resets on the 1st', () => {
    expect(monthStartUtcIso(DEC_21)).toBe('2026-12-01T00:00:00.000Z');
    expect(nextMonthStartUtcIso(DEC_21)).toBe('2027-01-01T00:00:00.000Z');
  });

  it('counts only real class games (2+ players) started this month', async () => {
    const calls: Array<[string, ...unknown[]]> = [];
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'gte']) {
      chain[m] = (...a: unknown[]) => {
        calls.push([m, ...a]);
        return chain;
      };
    }
    chain.then = (res: (v: unknown) => unknown) => Promise.resolve({ count: 7, error: null }).then(res);
    const db = { from: vi.fn(() => chain) };
    expect(await countClassGamesThisMonth(db as never, 't1', DEC_21)).toBe(7);
    expect(db.from).toHaveBeenCalledWith('classroom_rounds');
    expect(calls).toContainEqual(['eq', 'teacher_id', 't1']);
    expect(calls).toContainEqual(['gte', 'player_count', REAL_CLASS_MIN_PLAYERS]);
    expect(calls).toContainEqual(['gte', 'started_at', '2026-12-01T00:00:00.000Z']);
  });

  it('throws on a failed read, so the server can fail open on purpose', async () => {
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'gte']) chain[m] = () => chain;
    chain.then = (res: (v: unknown) => unknown) => Promise.resolve({ count: null, error: { message: 'down' } }).then(res);
    await expect(countClassGamesThisMonth({ from: () => chain } as never, 't1', DEC_21)).rejects.toThrow('down');
  });

  it('refuses a new room only for a known free teacher at the cap', () => {
    expect(liveGameCapRefuses({ proAccess: false, used: 15 })).toBe(true);
    expect(liveGameCapRefuses({ proAccess: false, used: 14 })).toBe(false);
    expect(liveGameCapRefuses({ proAccess: true, used: 40 })).toBe(false);
    expect(liveGameCapRefuses({ proAccess: null, used: 40 })).toBe(false);
    expect(liveGameCapRefuses({ proAccess: false, used: null })).toBe(false);
  });

  it('shows the meter from game 10, the card at the cap, and nothing when unknown or Pro', () => {
    expect(LIVE_GAME_METER_FROM).toBe(10);
    expect(liveGameCapView({ used: 9, hasProAccess: false })).toBe('none');
    expect(liveGameCapView({ used: 10, hasProAccess: false })).toBe('meter');
    expect(liveGameCapView({ used: 15, hasProAccess: false })).toBe('capped');
    expect(liveGameCapView({ used: null, hasProAccess: false })).toBe('none');
    expect(liveGameCapView({ used: 30, hasProAccess: true })).toBe('none');
    expect(liveGameCapView({ used: 3, hasProAccess: false, capHit: true })).toBe('capped');
  });
});
