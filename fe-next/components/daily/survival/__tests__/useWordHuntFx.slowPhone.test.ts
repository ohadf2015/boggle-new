// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useWordHuntFx } from '../useWordHuntFx';
import type { SurvivalGameState } from '../useSurvivalGameLogic';

const haptics = vi.hoisted(() => ({ hapticError: vi.fn(), hapticWordAccepted: vi.fn() }));
vi.mock('@/utils/haptics', () => haptics);
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
const triggerReward = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useGameRewards', () => ({ useGameRewards: () => ({ rewardId: 'r', triggerReward }) }));
vi.mock('@/hooks/useExperiment', () => {
  const trackExposure = () => {};
  return { useExperiment: () => ({ variant: 'control', trackExposure }) };
});

function state(feedbackSeq: number, feedbackType: string): SurvivalGameState {
  return {
    feedbackSeq,
    feedbackType,
    lastScoreIncrement: 2,
    attempts: [],
    lifePoints: 100,
    eliminatedLetters: new Set<string>(),
    isClueGaining: false,
    hasWon: false,
    isGameOver: false,
    liveScore: 0,
  } as unknown as SurvivalGameState;
}

function verdict(type: string, skipAnimations: boolean, calm: boolean) {
  const hook = renderHook(({ s }) => useWordHuntFx(s, skipAnimations, calm), { initialProps: { s: state(0, type) } });
  hook.rerender({ s: state(1, type) });
  return hook.result.current;
}

beforeEach(() => { vi.clearAllMocks(); });

describe('useWordHuntFx on a phone that runs slow', () => {
  it('Given a found word, Then the screen still flashes and the phone buzzes, but no particles run', () => {
    const fx = verdict('valid-word', true, false);
    expect(fx.flashTrigger).toBe(1);
    expect(fx.flashColor).toBe('bg-neo-lime/15');
    expect(fx.pixiEffects).toHaveLength(0);
    expect(haptics.hapticWordAccepted).toHaveBeenCalledTimes(1);
  });

  it('Given a rejected word, Then the phone buzzes but the screen never flashes red', () => {
    const fx = verdict('not-in-dictionary', true, false);
    expect(fx.flashTrigger).toBe(0);
    expect(haptics.hapticError).toHaveBeenCalledTimes(1);
  });

  it('Given the target word, Then the phone buzzes but no screen flash fires: the board plays the one solve burst', () => {
    const fx = verdict('target-found', true, false);
    expect(fx.flashTrigger).toBe(0);
    expect(haptics.hapticWordAccepted).toHaveBeenCalledTimes(1);
  });
});

describe('useWordHuntFx with motion turned off', () => {
  it('Given a found word, Then nothing flashes, though the buzz still confirms it', () => {
    const fx = verdict('valid-word', true, true);
    expect(fx.flashTrigger).toBe(0);
    expect(haptics.hapticWordAccepted).toHaveBeenCalledTimes(1);
  });
});

describe('useWordHuntFx on desktop', () => {
  it('Given the run is won, Then no full-screen firework, flash or shake plays over the board confetti', () => {
    const hook = renderHook(({ s }) => useWordHuntFx(s, false, false), { initialProps: { s: state(0, 'valid-word') } });
    hook.rerender({ s: { ...state(0, 'valid-word'), hasWon: true, isGameOver: true } as SurvivalGameState });
    expect(hook.result.current.pixiEffects.map((e) => e.type)).not.toContain('gameWon');
  });

  it('Given the target word, Then no second particle or reward burst stacks on the board confetti', () => {
    const fx = verdict('target-found', false, false);
    expect(fx.pixiEffects).toHaveLength(0);
    expect(triggerReward).not.toHaveBeenCalled();
  });

  it('Given a rejected word, Then no red flash or screen shake punishes the miss', () => {
    const fx = verdict('invalid-word', false, false);
    expect(fx.flashTrigger).toBe(0);
    expect(fx.pixiEffects).toHaveLength(0);
  });

  it('Given life falls low, Then no alarm embers start', () => {
    const hook = renderHook(({ s }) => useWordHuntFx(s, false, false), { initialProps: { s: state(0, 'valid-word') } });
    hook.rerender({ s: { ...state(0, 'valid-word'), lifePoints: 20 } as SurvivalGameState });
    expect(hook.result.current.pixiEffects.map((e) => e.type)).not.toContain('lowLife');
  });

  it('Given a found word, Then the canvas burst runs and no DOM confetti competes with the next swipe', () => {
    const fx = verdict('valid-word', false, false);
    expect(triggerReward).not.toHaveBeenCalled();
    expect(fx.pixiEffects.map((e) => e.type)).toContain('wordValid');
  });
});
