// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWheelTimer } from '../useWheelTimer';

const handlers = () => ({ onExpire: vi.fn(), onTick: vi.fn(), onWarning: vi.fn() });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useWheelTimer', () => {
  it('counts down on the wall clock and expires once', () => {
    const h = handlers();
    const { result } = renderHook(() => useWheelTimer({ duration: 3, running: true, ...h }));
    expect(result.current.clock.timeLeft()).toBe(3);
    act(() => { vi.advanceTimersByTime(3100); });
    expect(result.current.clock.timeLeft()).toBe(0);
    expect(h.onExpire).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(h.onExpire).toHaveBeenCalledTimes(1);
  });

  it('a background gap does not buy time and beeps only the current second', () => {
    const h = handlers();
    const { result } = renderHook(() => useWheelTimer({ duration: 20, running: true, ...h }));
    // Throttled tab: the wall clock moves 15s while intervals barely fire.
    act(() => { vi.setSystemTime(Date.now() + 15_000); vi.advanceTimersByTime(300); });
    expect(result.current.clock.timeLeft()).toBe(5);
    expect(h.onTick).toHaveBeenCalledTimes(1);
    expect(h.onTick).toHaveBeenLastCalledWith(5);
  });

  it('pausing freezes the remaining time', () => {
    const h = handlers();
    const { result, rerender } = renderHook(
      ({ running }) => useWheelTimer({ duration: 10, running, ...h }),
      { initialProps: { running: true } },
    );
    act(() => { vi.advanceTimersByTime(2000); });
    rerender({ running: false });
    act(() => { vi.advanceTimersByTime(30_000); });
    expect(result.current.clock.timeLeft()).toBe(8);
    rerender({ running: true });
    act(() => { vi.advanceTimersByTime(2000); });
    expect(result.current.clock.timeLeft()).toBe(6);
    expect(h.onExpire).not.toHaveBeenCalled();
  });

  it('fires the warning once at ten seconds left', () => {
    const h = handlers();
    renderHook(() => useWheelTimer({ duration: 12, running: true, ...h }));
    act(() => { vi.advanceTimersByTime(4000); });
    expect(h.onWarning).toHaveBeenCalledTimes(1);
  });

  it('notifies subscribers when the shown second changes', () => {
    const h = handlers();
    const { result } = renderHook(() => useWheelTimer({ duration: 5, running: true, ...h }));
    const listener = vi.fn();
    result.current.clock.subscribe(listener);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  describe('with a server-owned clock (external)', () => {
    it('shows the server second and never runs its own countdown', () => {
      const h = handlers();
      const { result } = renderHook(() => useWheelTimer({ duration: 60, running: true, external: 42, ...h }));
      expect(result.current.clock.timeLeft()).toBe(42);
      act(() => { vi.advanceTimersByTime(10_000); });
      expect(result.current.clock.timeLeft()).toBe(42);
    });

    it('shows the full duration while the server clock is unknown', () => {
      const h = handlers();
      const { result } = renderHook(() => useWheelTimer({ duration: 60, running: true, external: null, ...h }));
      expect(result.current.clock.timeLeft()).toBe(60);
      expect(h.onExpire).not.toHaveBeenCalled();
    });

    it('follows server updates: warns once, beeps the last seconds, expires once at zero', () => {
      const h = handlers();
      const listener = vi.fn();
      const { result, rerender } = renderHook(
        ({ external }) => useWheelTimer({ duration: 60, running: true, external, ...h }),
        { initialProps: { external: 12 as number | null } },
      );
      result.current.clock.subscribe(listener);
      rerender({ external: 9 });
      expect(result.current.clock.timeLeft()).toBe(9);
      expect(listener).toHaveBeenCalledTimes(1);
      expect(h.onWarning).toHaveBeenCalledTimes(1);
      expect(h.onTick).toHaveBeenLastCalledWith(9);
      rerender({ external: 8 });
      expect(h.onWarning).toHaveBeenCalledTimes(1);
      rerender({ external: 0 });
      rerender({ external: 0 });
      expect(h.onExpire).toHaveBeenCalledTimes(1);
    });
  });
});
