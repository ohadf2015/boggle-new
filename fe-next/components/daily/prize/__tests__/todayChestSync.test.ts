// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { openTodayChest, onOpenTodayChest, rememberOpenedPrize, subscribeTodayChest } from '../dayPrizeStore';

const PRIZE = { kind: 'clear' as const, tier: 'common' as const, coins: 20, xp: 50, claimed: true, fixed: false };

describe('today chest sync', () => {
  beforeEach(() => localStorage.clear());

  it('tells every view when the chest is remembered as open (a claim here, or a server read)', () => {
    const a = vi.fn();
    const b = vi.fn();
    const offA = subscribeTodayChest(a);
    const offB = subscribeTodayChest(b);
    rememberOpenedPrize(PRIZE);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
    offA();
    offB();
    rememberOpenedPrize(PRIZE);
    expect(a).toHaveBeenCalledTimes(1);
  });

  it('the map chest asks the chest card to open; nothing happens with no card listening', () => {
    expect(() => openTodayChest()).not.toThrow();
    const open = vi.fn();
    const off = onOpenTodayChest(open);
    openTodayChest();
    expect(open).toHaveBeenCalledTimes(1);
    off();
    openTodayChest();
    expect(open).toHaveBeenCalledTimes(1);
  });
});
