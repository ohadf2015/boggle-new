import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { createGame } from '@/shared/td/engine';
import { SAMPLE_WORDS } from '../sampleWords';
import { TIPS, TIPS_KEY } from '../tdTips';
import { useTdTips } from '../useTdTips';

describe('useTdTips', () => {
  beforeEach(() => localStorage.clear());

  it('Given a fresh device, then the build tip shows and is stored as seen at show time', () => {
    const game = { current: createGame({ seed: 1, words: SAMPLE_WORDS }) };
    const { result } = renderHook(() => useTdTips(game, 0, 'build', false, false));
    expect(result.current.tip?.id).toBe('build');
    expect(JSON.parse(localStorage.getItem(TIPS_KEY)!)).toContain('build');
  });

  it('Given skip tips, then every tip is stored as seen so none return after a reload', () => {
    const game = { current: createGame({ seed: 1, words: SAMPLE_WORDS }) };
    const { result } = renderHook(() => useTdTips(game, 0, 'build', false, false));
    act(() => result.current.skipAll());
    expect(result.current.tip).toBeNull();
    expect(JSON.parse(localStorage.getItem(TIPS_KEY)!).sort()).toEqual([...TIPS].sort());
  });
});
