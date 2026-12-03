// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  useConsentAskTrigger,
  resetConsentAskMomentForTests,
  BROWSING_ASK_VISIBLE_MS,
} from '../consentAskMoment';
import { GAMES_PLAYED_EVENT } from '@/utils/pushNotifications/types';
import { GAMES_COMPLETED_COUNT_KEY } from '@/utils/gamesCompletedCount';

function setVisibility(state: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('useConsentAskTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    resetConsentAskMomentForTests();
    setVisibility('visible');
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('stays quiet on arrival, then asks when the first game finishes', () => {
    const { result } = renderHook(() => useConsentAskTrigger('/en/singleplayer'));
    expect(result.current).toBeNull();

    act(() => {
      localStorage.setItem(GAMES_COMPLETED_COUNT_KEY, '1');
      window.dispatchEvent(new Event(GAMES_PLAYED_EVENT));
    });
    expect(result.current).toBe('game_completed');
  });

  it('asks a returning player on arrival', () => {
    localStorage.setItem(GAMES_COMPLETED_COUNT_KEY, '4');
    const { result } = renderHook(() => useConsentAskTrigger('/en'));
    expect(result.current).toBe('game_completed');
  });

  it('asks a reader on their second page', () => {
    const { result, rerender } = renderHook(({ p }) => useConsentAskTrigger(p), {
      initialProps: { p: '/en/blog/a' },
    });
    expect(result.current).toBeNull();
    rerender({ p: '/en/blog/b' });
    expect(result.current).toBe('browsing');
  });

  it('counts only visible time toward the reading fallback', () => {
    const { result } = renderHook(() => useConsentAskTrigger('/en/tools/word-solver'));
    act(() => vi.advanceTimersByTime(BROWSING_ASK_VISIBLE_MS - 10_000));
    act(() => setVisibility('hidden'));
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toBeNull();

    act(() => setVisibility('visible'));
    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current).toBe('browsing');
  });

  it('does not treat walking into a game as browsing', () => {
    const { result, rerender } = renderHook(({ p }) => useConsentAskTrigger(p), { initialProps: { p: '/en' } });
    rerender({ p: '/en/singleplayer' });
    expect(result.current).toBeNull();
    rerender({ p: '/en/multiplayer/ABCD' });
    expect(result.current).toBeNull();
  });

  it('does not count time spent on a game screen, then asks with after-game copy', () => {
    const { result } = renderHook(() => useConsentAskTrigger('/en/singleplayer'));
    act(() => vi.advanceTimersByTime(45_000));
    expect(result.current).toBeNull();
    act(() => {
      localStorage.setItem(GAMES_COMPLETED_COUNT_KEY, '1');
      window.dispatchEvent(new Event(GAMES_PLAYED_EVENT));
    });
    expect(result.current).toBe('game_completed');
  });

  it('pauses the reading clock while a round or recap holds the screen', () => {
    const { result, rerender } = renderHook(({ quiet }) => useConsentAskTrigger('/en/word-tower', quiet), {
      initialProps: { quiet: true },
    });
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toBeNull();
    rerender({ quiet: false });
    act(() => vi.advanceTimersByTime(BROWSING_ASK_VISIBLE_MS));
    expect(result.current).toBe('browsing');
  });

  it('stores nothing while deciding when to ask', () => {
    const { rerender } = renderHook(({ p }) => useConsentAskTrigger(p), { initialProps: { p: '/en/faq' } });
    rerender({ p: '/en/rules' });
    act(() => vi.advanceTimersByTime(BROWSING_ASK_VISIBLE_MS));
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
