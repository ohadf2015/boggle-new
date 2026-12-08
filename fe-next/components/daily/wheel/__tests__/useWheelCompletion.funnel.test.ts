// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('@/utils/dailyChallenge', () => ({
  saveWordWheelResult: vi.fn(),
  getDailyStreak: vi.fn(() => ({ currentStreak: 1 })),
  updateDailyStreak: vi.fn(() => ({ currentStreak: 1 })),
  getDailyChallengeDate: vi.fn(() => '2026-12-08'),
}));
vi.mock('../submitWordWheelDailyResult', () => ({ submitWordWheelDailyResult: vi.fn() }));
vi.mock('../WheelTimeUpStamp', () => ({ shouldPlayFinishBeat: vi.fn(() => false) }));
vi.mock('@/utils/growthTracking', () => ({ trackDailyPuzzle: vi.fn() }));

import { useWheelCompletion } from '../useWheelCompletion';
import { trackDailyPuzzle } from '@/utils/growthTracking';

const result = { wordsFound: ['cat', 'act'], score: 20, timeSeconds: 60 };
const meta = { puzzleDate: '2026-12-08', puzzleNumber: 1, centerLetter: 'a' };

function complete(isPractice: boolean, isCatchup = false) {
  const { result: hook } = renderHook(() =>
    useWheelCompletion({
      language: 'en', isPractice, isCatchup, isAuthenticated: false, profile: null, guestFingerprint: null,
      setGameActive: vi.fn(), setGameResult: vi.fn(), setPhase: vi.fn(),
    }),
  );
  act(() => hook.current.handleComplete(result, meta));
}

describe('useWheelCompletion — daily puzzle funnel', () => {
  beforeEach(() => vi.mocked(trackDailyPuzzle).mockClear());

  it('Given a daily wheel run, When it ends, Then daily_puzzle_completed fires for word_wheel', () => {
    complete(false);
    expect(trackDailyPuzzle).toHaveBeenCalledWith('completed', 'word_wheel', { words: 2, score: 20, catchup: false });
  });

  it('Given a practice wheel, When it ends, Then the daily funnel stays silent', () => {
    complete(true);
    expect(trackDailyPuzzle).not.toHaveBeenCalled();
  });
});
