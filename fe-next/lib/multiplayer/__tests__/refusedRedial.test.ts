import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRefusedRedial, refusedRedialDelay, MAX_REFUSED_REDIALS } from '../refusedRedial';

describe('refused connection redial', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('given a refused class, then retries spread out and outlast the one-minute limit window', () => {
    const earliest = Array.from({ length: MAX_REFUSED_REDIALS }, (_, i) => refusedRedialDelay(i, () => 0)!);
    expect(earliest[0]).toBeGreaterThanOrEqual(2000);
    expect(refusedRedialDelay(0, () => 1)).toBeLessThan(12_000);
    expect(refusedRedialDelay(0, () => 1)! - earliest[0]).toBeGreaterThanOrEqual(5000);
    expect(earliest.reduce((a, b) => a + b, 0)).toBeGreaterThan(60_000);
    expect(refusedRedialDelay(MAX_REFUSED_REDIALS)).toBeNull();
  });

  it('given repeated refusals, then each schedules one dial until the budget is spent', () => {
    const dial = vi.fn();
    const redial = createRefusedRedial(dial);
    for (let i = 0; i < MAX_REFUSED_REDIALS; i++) {
      expect(redial.schedule()).toBe(true);
      vi.runAllTimers();
    }
    expect(dial).toHaveBeenCalledTimes(MAX_REFUSED_REDIALS);
    expect(redial.schedule()).toBe(false);
    redial.reset();
    expect(redial.schedule()).toBe(true);
  });

  it('given a page that is gone, then a pending retry never dials', () => {
    const dial = vi.fn();
    const redial = createRefusedRedial(dial);
    redial.schedule();
    redial.reset();
    vi.runAllTimers();
    expect(dial).not.toHaveBeenCalled();
  });

  it('given the server drops us right after connecting, then the retry waits instead of looping', () => {
    const dial = vi.fn();
    const redial = createRefusedRedial(dial);
    redial.connected();
    redial.dropped();
    expect(dial).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(dial).toHaveBeenCalledTimes(1);

    redial.connected();
    vi.advanceTimersByTime(60_000);
    redial.dropped();
    expect(dial).toHaveBeenCalledTimes(2);
  });
});
