// @vitest-environment happy-dom
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const trackGrowthEvent = vi.fn();
vi.mock('@/utils/growthTracking', () => ({
  trackGrowthEvent: (...a: unknown[]) => trackGrowthEvent(...a),
}));

const saveClassRoundRating = vi.fn();
vi.mock('@/lib/education/classRoundRatingWrite', () => ({
  saveClassRoundRating: (...a: unknown[]) => saveClassRoundRating(...a),
}));

import { useGameFeedback } from '../useGameFeedback';

const base = {
  surface: 'singleplayer' as const,
  gameMode: 'classic',
  language: 'en',
  eligible: true,
  throttleKey: 's1',
};

beforeEach(() => {
  trackGrowthEvent.mockClear();
  saveClassRoundRating.mockClear();
  window.localStorage.clear();
  window.sessionStorage.clear();
  // Default: plenty of prior games so the min-games gate is satisfied.
  window.localStorage.setItem('lc_fb_games', '5');
});

describe('useGameFeedback', () => {
  it('shows when eligible, enough games played, and no recent prompt', () => {
    const { result } = renderHook(() => useGameFeedback(base));
    expect(result.current.shouldShow).toBe(true);
  });

  it('stays hidden when the caller marks it ineligible', () => {
    const { result } = renderHook(() => useGameFeedback({ ...base, eligible: false }));
    expect(result.current.shouldShow).toBe(false);
  });

  it('does not prompt a brand-new player (fewer than 2 games)', () => {
    window.localStorage.setItem('lc_fb_games', '0');
    const { result } = renderHook(() => useGameFeedback(base));
    // Mount counts this game (→ 1), still below the min-games threshold.
    expect(result.current.shouldShow).toBe(false);
  });

  it('respects the global cooldown — no prompt if one was shown recently', () => {
    window.localStorage.setItem('lc_fb_last', String(Date.now()));
    const { result } = renderHook(() => useGameFeedback(base));
    expect(result.current.shouldShow).toBe(false);
  });

  it('prompts again once the cooldown has elapsed', () => {
    const fourDaysAgo = Date.now() - 4 * 24 * 60 * 60 * 1000;
    window.localStorage.setItem('lc_fb_last', String(fourDaysAgo));
    const { result } = renderHook(() => useGameFeedback(base));
    expect(result.current.shouldShow).toBe(true);
  });

  it('records game_feedback with the surface, rating value, and context', () => {
    const { result } = renderHook(() => useGameFeedback(base));
    act(() => result.current.recordRating('great'));
    expect(trackGrowthEvent).toHaveBeenCalledWith(
      'game_feedback',
      expect.objectContaining({
        surface: 'singleplayer',
        rating: 'great',
        ratingValue: 3,
        gameMode: 'classic',
        language: 'en',
      }),
    );
    const payload = trackGrowthEvent.mock.calls[0][1] as Record<string, unknown>;
    expect(payload).not.toHaveProperty('classroom_id');
    expect(payload).not.toHaveProperty('game_code');
  });

  it('stamps classroom_id and game_code on a class rating without skipping the throttle', () => {
    window.localStorage.setItem('lc_fb_last', String(Date.now()));
    const { result } = renderHook(() =>
      useGameFeedback({
        ...base,
        surface: 'class_round',
        classroomId: 'class-1',
        gameCode: 'ABC123',
        throttleKey: 'ABC123',
      }),
    );
    expect(result.current.shouldShow).toBe(false);
    act(() => result.current.recordRating('ok'));
    expect(trackGrowthEvent).toHaveBeenCalledWith(
      'game_feedback',
      expect.objectContaining({
        surface: 'class_round',
        rating: 'ok',
        ratingValue: 2,
        classroom_id: 'class-1',
        game_code: 'ABC123',
      }),
    );
  });

  it('opens the global cooldown after answering, so other surfaces stay quiet', () => {
    const { result } = renderHook(() => useGameFeedback(base));
    act(() => result.current.recordRating('ok'));
    // A different surface should now be suppressed by the shared cooldown.
    const other = renderHook(() =>
      useGameFeedback({ ...base, surface: 'daily', throttleKey: 'd1' }),
    );
    expect(other.result.current.shouldShow).toBe(false);
  });

  it('dismiss opens the cooldown and hides, without firing an event', () => {
    const { result } = renderHook(() => useGameFeedback(base));
    act(() => result.current.dismiss());
    expect(result.current.shouldShow).toBe(false);
    expect(trackGrowthEvent).not.toHaveBeenCalled();
    expect(saveClassRoundRating).not.toHaveBeenCalled();
    expect(window.localStorage.getItem('lc_fb_last')).not.toBeNull();
  });

  it('persists a class rating and leaves other surfaces as events only', () => {
    const { result } = renderHook(() =>
      useGameFeedback({
        ...base,
        surface: 'class_round',
        classroomId: 'class-1',
        gameCode: 'ABC123',
        studentId: 'student-1',
        throttleKey: 'ABC123',
      }),
    );
    act(() => result.current.recordRating('great'));
    expect(saveClassRoundRating).toHaveBeenCalledWith({
      surface: 'class_round',
      studentId: 'student-1',
      classroomId: 'class-1',
      gameCode: 'ABC123',
      rating: 'great',
    });

    saveClassRoundRating.mockClear();
    const other = renderHook(() => useGameFeedback(base));
    act(() => other.result.current.recordRating('ok'));
    expect(saveClassRoundRating).not.toHaveBeenCalled();
  });

  describe('first game in a mode', () => {
    it('asks whether it was clear how to play, once per mode', () => {
      const first = renderHook(() => useGameFeedback({ ...base, gameMode: 'connections', throttleKey: 'c1' }));
      expect(first.result.current.kind).toBe('clarity');
      window.localStorage.removeItem('lc_fb_last');
      const second = renderHook(() => useGameFeedback({ ...base, gameMode: 'connections', throttleKey: 'c2' }));
      expect(second.result.current.kind).toBe('rating');
    });

    it('still respects the shared budget', () => {
      window.localStorage.setItem('lc_fb_last', String(Date.now()));
      const { result } = renderHook(() => useGameFeedback({ ...base, gameMode: 'blast' }));
      expect(result.current.shouldShow).toBe(false);
    });

    it('never swaps the question on a class round', () => {
      const { result } = renderHook(() => useGameFeedback({ ...base, surface: 'class_round', gameMode: 'wordcraft' }));
      expect(result.current.kind).toBe('rating');
    });

    it('records the answer and opens the cooldown', () => {
      const { result } = renderHook(() => useGameFeedback({ ...base, gameMode: 'connections' }));
      act(() => result.current.recordClarity(false));
      expect(trackGrowthEvent).toHaveBeenCalledWith(
        'mode_clarity_feedback',
        expect.objectContaining({ surface: 'singleplayer', clear: false, gameMode: 'connections' }),
      );
      expect(window.localStorage.getItem('lc_fb_last')).not.toBeNull();
    });
  });
});
