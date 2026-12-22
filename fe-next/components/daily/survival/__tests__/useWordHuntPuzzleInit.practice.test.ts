// @vitest-environment happy-dom
import { renderHook, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useWordHuntPuzzleInit } from '../useWordHuntPuzzleInit';
import { DAILY_WORD_POOL } from '@/utils/dailyChallenge/dailyWordPool';

describe('useWordHuntPuzzleInit in practice', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('deals its own board instead of today\'s, so practice never reveals the daily answer', async () => {
    const setPhase = vi.fn();
    const setTargetWord = vi.fn();
    renderHook(() => useWordHuntPuzzleInit({
      gameLanguage: 'en', today: '2026-12-22', resetCount: 0, isAuthenticated: false, profileId: null,
      catchupDate: null, isPractice: true, online: true, setPhase, setPuzzleDate: vi.fn(),
      setPuzzleNumber: vi.fn(), setForfeitedToday: vi.fn(), setStoredResult: vi.fn(), setGrid: vi.fn(),
      setTargetWord, setMeaning: vi.fn(),
    }));
    await waitFor(() => expect(setPhase).toHaveBeenLastCalledWith('ready'));
    expect(DAILY_WORD_POOL.en).toContain(setTargetWord.mock.calls[0][0]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
