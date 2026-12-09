import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

const { successMock } = vi.hoisted(() => ({ successMock: vi.fn() }));
vi.mock('react-hot-toast', () => ({
  default: Object.assign(vi.fn(), { success: successMock }),
}));
vi.mock('@/utils/hapticFeedback', () => ({ triggerHaptic: vi.fn() }));
vi.mock('@/components/blast/legacy/utils/blastTelemetry', () => ({ trackBlastBadgeUnlocked: vi.fn() }));
vi.mock('@/components/blast/legacy/utils/blastBadges', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  computeEarnedBadges: () => ['b1'],
  getBadgeDef: (id: string) => ({ id, icon: 'x', labelKey: 'badge.label', descKey: 'badge.desc' }),
}));
vi.mock('@/stores/blastBadgeStore', () => {
  const state = { unlockedIds: [] as string[], diffNewBadges: (ids: string[]) => ids, unlockBadge: vi.fn() };
  return { useBlastBadgeStore: Object.assign(() => state, { getState: () => state }) };
});

import { useBlastBadgeUnlocks } from '../useBlastBadgeUnlocks';

describe('useBlastBadgeUnlocks toast', () => {
  beforeEach(() => { vi.useFakeTimers(); successMock.mockReset(); });
  afterEach(() => vi.useRealTimers());

  it('announces a new badge through react-hot-toast', () => {
    renderHook(() =>
      useBlastBadgeUnlocks({ results: { finalScore: 10 } as never, t: (k: string) => k }),
    );
    act(() => { vi.advanceTimersByTime(10); });
    expect(successMock).toHaveBeenCalledTimes(1);
    expect(String(successMock.mock.calls[0][0])).toContain('badge.label');
  });
});
