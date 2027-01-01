import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ flag: 'all' as string, weak: false, slow: false, reduced: false, track: vi.fn() }));
vi.mock('@/hooks/usePostHogFlag', () => ({ usePostHogFlag: (key: string) => (key === 'word-wheel-3d' ? h.flag : 'off') }));
vi.mock('@/lib/animation/variety', async (orig) => ({ ...(await orig<object>()), lowEndMotion: () => h.weak }));
vi.mock('@/lib/perf/runtimeTier', async (orig) => ({ ...(await orig<object>()), getRuntimeDowngrade: () => h.slow }));
vi.mock('@/contexts/AccessibilityContext', () => ({ useShouldReduceMotion: () => h.reduced }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: h.track }));

import { useWheel3d } from '../useWheel3d';

type Input = Parameters<typeof useWheel3d>[0];
const base: Input = { playerKey: 'abc123', practice: false, puzzleDate: '2027-01-12', live: false };
const run = (p: Partial<Input> = {}) => renderHook((x: Input) => useWheel3d(x), { initialProps: { ...base, ...p } });

beforeEach(() => {
  Object.assign(h, { flag: 'all', weak: false, slow: false, reduced: false });
  h.track.mockClear();
  sessionStorage.clear();
  window.history.replaceState({}, '', '/en/daily/word-wheel');
});

describe('useWheel3d', () => {
  it('records the daily round once, with the wheel that was shown', () => {
    const { result, rerender } = run();
    expect(h.track).not.toHaveBeenCalled();
    rerender({ ...base, live: true });
    rerender({ ...base, live: true });
    expect(result.current).toBe(true);
    expect(h.track).toHaveBeenCalledTimes(1);
    expect(h.track).toHaveBeenCalledWith('word_wheel_board_round', { puzzleDate: '2027-01-12', arm: '3d', shown: '3d', why: 'arm', slow: false });
  });

  it('is today\'s wheel for everyone while the switch is off', () => {
    h.flag = 'off';
    const { result } = run({ live: true });
    expect(result.current).toBe(false);
    expect(h.track).not.toHaveBeenCalled();
  });

  it('never swaps the wheel in the middle of a round', () => {
    h.flag = 'off';
    const { result, rerender } = run();
    rerender({ ...base, live: true });
    h.flag = 'all';
    rerender({ ...base, live: true });
    expect(result.current).toBe(false);
  });

  it('keeps today\'s wheel on weak and slow phones and with reduced motion', () => {
    h.weak = true;
    expect(run().result.current).toBe(false);
    Object.assign(h, { weak: false, slow: true });
    expect(run().result.current).toBe(false);
    Object.assign(h, { slow: false, reduced: true });
    expect(run().result.current).toBe(false);
  });

  it('leaves practice out of the comparison, but lets ?wheel3d=1 show it there', () => {
    expect(run({ practice: true, live: true }).result.current).toBe(false);
    window.history.replaceState({}, '', '/en/daily/word-wheel?practice=1&wheel3d=1');
    h.flag = 'off';
    expect(run({ practice: true, live: true }).result.current).toBe(true);
    expect(h.track).not.toHaveBeenCalled();
  });
});
