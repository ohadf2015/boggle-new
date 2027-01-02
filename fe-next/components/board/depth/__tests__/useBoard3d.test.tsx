import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ flag: 'all' as string, weak: false, slow: false, reduced: false, track: vi.fn() }));
vi.mock('@/hooks/usePostHogFlag', () => ({ usePostHogFlag: () => h.flag }));
vi.mock('@/lib/animation/variety', async (orig) => ({ ...(await orig<object>()), lowEndMotion: () => h.weak }));
vi.mock('@/lib/perf/runtimeTier', async (orig) => ({ ...(await orig<object>()), getRuntimeDowngrade: () => h.slow }));
vi.mock('@/contexts/AccessibilityContext', () => ({ useShouldReduceMotion: () => h.reduced }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: h.track }));

import { roomGroup } from '@/lib/analytics/roomGroup';
import { useBoard3d } from '../useBoard3d';

const run = (p: Partial<Parameters<typeof useBoard3d>[0]> = {}) =>
  renderHook((x: Parameters<typeof useBoard3d>[0]) => useBoard3d(x), { initialProps: { gameCode: 'ROOM1', eligible: true, live: false, ...p } });

beforeEach(() => {
  Object.assign(h, { flag: 'all', weak: false, slow: false, reduced: false });
  h.track.mockClear();
  sessionStorage.clear();
  window.history.replaceState({}, '', '/en');
});

describe('useBoard3d', () => {
  it('records the round once, with the board that was shown', () => {
    const { result, rerender } = run();
    expect(result.current.on).toBe(true);
    expect(h.track).not.toHaveBeenCalled();
    rerender({ gameCode: 'ROOM1', eligible: true, live: true });
    rerender({ gameCode: 'ROOM1', eligible: true, live: true });
    expect(h.track).toHaveBeenCalledTimes(1);
    expect(h.track).toHaveBeenCalledWith('classic_board_round', { gameCode: 'ROOM1', group: roomGroup('ROOM1'), arm: '3d', shown: '3d', why: 'arm', slow: false });
  });

  it('never swaps the board in the middle of a round', () => {
    h.flag = 'off';
    const { result, rerender } = run();
    rerender({ gameCode: 'ROOM1', eligible: true, live: true });
    h.flag = 'all';
    rerender({ gameCode: 'ROOM1', eligible: true, live: true });
    expect(result.current.on).toBe(false);
    rerender({ gameCode: 'ROOM1', eligible: true, live: false });
    expect(result.current.on).toBe(true);
  });

  it('gives a player who rejoins mid-round the room\'s board, recorded once', () => {
    const { result } = run({ live: true });
    expect(result.current).toEqual({ on: true, live: true });
    expect(h.track).toHaveBeenCalledTimes(1);
    expect(h.track.mock.calls[0][1]).toMatchObject({ shown: '3d', why: 'arm' });
  });

  it('goes back to the flat board on a phone that turned out to be slow', () => {
    h.slow = true;
    expect(run().result.current.on).toBe(false);
  });

  it('keeps the flat board for weak phones and reduced motion', () => {
    h.weak = true;
    expect(run().result.current.on).toBe(false);
    h.weak = false; h.reduced = true;
    expect(run().result.current.on).toBe(false);
  });

  it('keeps the flat board on a phone the grid already marked low-end', () => {
    document.documentElement.classList.add('low-end-device');
    expect(run().result.current.on).toBe(false);
    document.documentElement.classList.remove('low-end-device');
  });

  it('honours ?board3d=1 with the switch off, and records nothing for it', () => {
    h.flag = 'off';
    window.history.replaceState({}, '', '/en?board3d=1');
    const { result, rerender } = run({ gameCode: '' });
    act(() => {});
    expect(result.current.on).toBe(true);
    rerender({ gameCode: '', eligible: true, live: true });
    expect(h.track).not.toHaveBeenCalled();
  });
});
