import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import { TAP_MIN, IDLE_MS, ESCALATE_MS } from '../../lib/ftue/mpStuckCoach';
import { MAX_COACHED_ROUNDS, stuckCoachKey } from '../../lib/ftue/stuckCoachMemory';

const shownSpy = vi.fn();
const outcomeSpy = vi.fn();
vi.mock('../../utils/posthogEngagement', () => ({
  trackMpStuckCoachShown: (...a: unknown[]) => shownSpy(...a),
  trackMpStuckCoachOutcome: (...a: unknown[]) => outcomeSpy(...a),
}));

let exampleWord: string | null = 'cat';
vi.mock('../useCoachExampleWord', () => ({ useCoachExampleWord: () => exampleWord }));

import { useStuckCoach, FIRST_ROUND_IDLE_MS, AUTO_HIDE_MS, TAP_NUDGE_MS, type UseStuckCoachArgs } from '../useStuckCoach';
import { setCoachOnScreen } from '../../lib/tutorial/modeCoachStore';

function args(overrides: Partial<UseStuckCoachArgs> = {}): UseStuckCoachArgs {
  return { mode: 'classic', active: true, wordsFound: 0, totalGamesPlayed: 0, isDesktop: false, ...overrides };
}

const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe('useStuckCoach', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    exampleWord = 'cat';
    setCoachOnScreen(false);
    shownSpy.mockClear();
    outcomeSpy.mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows tap-hint after repeated single taps and remembers the mode at show-time', () => {
    const { result } = renderHook(() => useStuckCoach(args()));
    act(() => {
      for (let i = 0; i < TAP_MIN; i++) result.current.markTap();
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.stage).toBe('tap-hint');
    expect(shownSpy).toHaveBeenCalledWith(expect.objectContaining({ stage: 'tap-hint', mode: 'classic' }));
    expect(localStorage.getItem(stuckCoachKey('classic'))).toBe('shown');
  });

  it('given a generic mode, nudges after IDLE_MS of no activity, and activity restarts the clock', () => {
    const { result } = renderHook(() => useStuckCoach(args({ mode: 'blast', totalGamesPlayed: undefined })));
    tick(IDLE_MS - 2000);
    act(() => result.current.markActivity());
    tick(IDLE_MS - 1000);
    expect(result.current.visible).toBe(false);
    tick(2000);
    expect(result.current.stage).toBe('idle-nudge');
    expect(shownSpy).toHaveBeenCalledWith(expect.objectContaining({ mode: 'blast', trigger: 'stuck' }));
  });

  it('shows someone new a word as the round opens, not once they are stuck', () => {
    const { result } = renderHook(() => useStuckCoach(args({ teachAtStart: true })));
    tick(FIRST_ROUND_IDLE_MS + 1000);
    expect(result.current.stage).toBe('idle-nudge');
    expect(result.current.exampleWord).toBe('cat');
    expect(shownSpy).toHaveBeenCalledWith(expect.objectContaining({ trigger: 'start' }));
  });

  it('once closed at the start, stays closed for the round', () => {
    const { result } = renderHook(() => useStuckCoach(args({ teachAtStart: true })));
    tick(FIRST_ROUND_IDLE_MS + 1000);
    act(() => result.current.dismiss());
    tick(30_000);
    expect(result.current.visible).toBe(false);
    expect(shownSpy).toHaveBeenCalledTimes(1);
  });

  it('given the game count loads after the card is up, keeps that card and does not start over', () => {
    const { result, rerender } = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), { initialProps: args({ teachAtStart: true }) });
    tick(FIRST_ROUND_IDLE_MS + 1000);
    rerender(args({ teachAtStart: false, totalGamesPlayed: 2 }));
    expect(result.current.stage).toBe('idle-nudge');
    act(() => result.current.dismiss());
    tick(30_000);
    expect(shownSpy).toHaveBeenCalledTimes(1);
  });

  it.each([1_500, 5_000, 12_000])('given a veteran whose count loads %i ms in, takes the card away for good', (ms) => {
    const { result, rerender } = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), { initialProps: args({ teachAtStart: true }) });
    tick(ms);
    expect(shownSpy).toHaveBeenCalledTimes(1);
    rerender(args({ teachAtStart: false, totalGamesPlayed: 50 }));
    expect(result.current.visible).toBe(false);
    tick(40_000);
    expect(result.current.visible).toBe(false);
    expect(shownSpy).toHaveBeenCalledTimes(1);
  });

  it('given a finger held down mid-word, waits for it to lift before showing anything', () => {
    const { result } = renderHook(() => useStuckCoach(args({ teachAtStart: true })));
    const button = document.body.appendChild(document.createElement('button'));
    button.focus();
    act(() => { window.dispatchEvent(new Event('pointerdown')); button.blur(); });
    tick(6_000);
    expect(result.current.visible).toBe(false);
    act(() => { window.dispatchEvent(new Event('pointerup')); });
    tick(2_000);
    expect(result.current.visible).toBe(true);
  });

  it('given a veteran whose count loads as the round opens, never shows the lesson', () => {
    const { result, rerender } = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), { initialProps: args({ teachAtStart: true }) });
    tick(500);
    rerender(args({ teachAtStart: false, totalGamesPlayed: 50 }));
    tick(30_000);
    expect(result.current.visible).toBe(false);
    expect(shownSpy).not.toHaveBeenCalled();
  });

  it('leaves someone who already found a word in this mode alone at the start', () => {
    localStorage.setItem(stuckCoachKey('classic'), 'found');
    const { result } = renderHook(() => useStuckCoach(args({ teachAtStart: true })));
    tick(FIRST_ROUND_IDLE_MS + 1000);
    expect(result.current.visible).toBe(false);
  });

  it('reports "helped" when the mode counts its first word while the card is up', () => {
    const { result, rerender } = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), { initialProps: args() });
    tick(IDLE_MS + 1000);
    expect(result.current.visible).toBe(true);
    tick(2000);
    rerender(args({ wordsFound: 1 }));
    expect(result.current.visible).toBe(false);
    expect(outcomeSpy).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'helped', mode: 'classic' }));
    expect(localStorage.getItem(stuckCoachKey('classic'))).toBe('found');
  });

  it('escalates an ignored nudge to a real word from the board, then never shows a third card', () => {
    const { result } = renderHook(() => useStuckCoach(args()));
    tick(IDLE_MS + 1000);
    expect(result.current.stage).toBe('idle-nudge');
    tick(AUTO_HIDE_MS);
    expect(result.current.visible).toBe(false);
    expect(outcomeSpy).toHaveBeenCalledWith(expect.objectContaining({ stage: 'idle-nudge', outcome: 'ignored' }));

    tick(ESCALATE_MS + 1000);
    expect(result.current.stage).toBe('example');
    expect(result.current.exampleWord).toBe('cat');

    tick(AUTO_HIDE_MS + 60_000);
    expect(shownSpy).toHaveBeenCalledTimes(2);
    expect(result.current.visible).toBe(false);
  });

  it('does not escalate without a word to show (wheel modes)', () => {
    exampleWord = null;
    const { result } = renderHook(() => useStuckCoach(args({ mode: 'wheelRush', totalGamesPlayed: undefined })));
    tick(IDLE_MS + 1000);
    tick(AUTO_HIDE_MS + ESCALATE_MS + 30_000);
    expect(shownSpy).toHaveBeenCalledTimes(1);
    expect(result.current.visible).toBe(false);
  });

  it('"Got it" ends the episode: dismissed outcome, callback, no escalation', () => {
    const onDismissed = vi.fn();
    const { result } = renderHook(() => useStuckCoach(args({ onDismissed })));
    tick(IDLE_MS + 1000);
    act(() => result.current.dismiss());
    expect(outcomeSpy).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'dismissed' }));
    expect(onDismissed).toHaveBeenCalledTimes(1);
    tick(ESCALATE_MS + 30_000);
    expect(shownSpy).toHaveBeenCalledTimes(1);
  });

  it('calls onShown with the stage so modes keep their legacy events', () => {
    const onShown = vi.fn();
    renderHook(() => useStuckCoach(args({ onShown })));
    tick(IDLE_MS + 1000);
    expect(onShown).toHaveBeenCalledWith('idle-nudge');
  });

  it('never shows for classic veterans', () => {
    const { result } = renderHook(() => useStuckCoach(args({ totalGamesPlayed: 5 })));
    tick(IDLE_MS * 3);
    expect(result.current.visible).toBe(false);
  });

  it(`coaches a player who has not scored once a round for ${MAX_COACHED_ROUNDS} rounds, then stays silent`, () => {
    for (let round = 0; round < MAX_COACHED_ROUNDS; round++) {
      const r = renderHook(() => useStuckCoach(args({ mode: 'blast' })));
      tick(IDLE_MS + 1000);
      expect(r.result.current.visible).toBe(true);
      r.unmount();
    }
    shownSpy.mockClear();

    const after = renderHook(() => useStuckCoach(args({ mode: 'blast' })));
    tick(IDLE_MS * 3);
    expect(after.result.current.visible).toBe(false);
    expect(shownSpy).not.toHaveBeenCalled();
  });

  it('the nudge and its escalation in one round count as one showing', () => {
    const first = renderHook(() => useStuckCoach(args()));
    tick(IDLE_MS + 1000);
    tick(AUTO_HIDE_MS);
    tick(ESCALATE_MS + 1000);
    expect(first.result.current.stage).toBe('example');
    first.unmount();

    const second = renderHook(() => useStuckCoach(args()));
    tick(IDLE_MS + 1000);
    expect(second.result.current.visible).toBe(true);
  });

  describe('tap nudge (repeated taps with no drag)', () => {
    const tapTimes = (result: { current: { markTap: () => void } }, n: number) =>
      act(() => { for (let i = 0; i < n; i++) result.current.markTap(); });

    it('animates a swipe hint after TAP_MIN taps, even in a mode already coached twice', () => {
      localStorage.setItem(stuckCoachKey('classic'), 'shown2');
      const { result } = renderHook(() => useStuckCoach(args()));
      expect(result.current.tapNudge).toBe(false);
      tapTimes(result, TAP_MIN);
      expect(result.current.tapNudge).toBe(true);
      expect(result.current.visible).toBe(false);
    });

    it('hides itself after a few seconds', () => {
      localStorage.setItem(stuckCoachKey('classic'), 'shown2');
      const { result } = renderHook(() => useStuckCoach(args()));
      tapTimes(result, TAP_MIN);
      tick(TAP_NUDGE_MS + 100);
      expect(result.current.tapNudge).toBe(false);
    });

    it('stops as soon as the player starts a drag', () => {
      localStorage.setItem(stuckCoachKey('classic'), 'shown2');
      const { result } = renderHook(() => useStuckCoach(args()));
      tapTimes(result, TAP_MIN);
      act(() => result.current.markDragStart());
      expect(result.current.tapNudge).toBe(false);
    });

    it('is not shown to a player who has scored in this mode before, or this round', () => {
      localStorage.setItem(stuckCoachKey('classic'), 'found');
      const veteran = renderHook(() => useStuckCoach(args()));
      tapTimes(veteran.result, TAP_MIN + 3);
      expect(veteran.result.current.tapNudge).toBe(false);

      localStorage.clear();
      const scored = renderHook(() => useStuckCoach(args({ wordsFound: 1 })));
      tapTimes(scored.result, TAP_MIN + 3);
      expect(scored.result.current.tapNudge).toBe(false);
    });

    it('is not shown on desktop, and plays once per round', () => {
      localStorage.setItem(stuckCoachKey('classic'), 'shown2');
      const desktop = renderHook(() => useStuckCoach(args({ isDesktop: true })));
      tapTimes(desktop.result, TAP_MIN + 3);
      expect(desktop.result.current.tapNudge).toBe(false);

      const { result } = renderHook(() => useStuckCoach(args()));
      tapTimes(result, TAP_MIN);
      tick(TAP_NUDGE_MS + 100);
      tapTimes(result, TAP_MIN * 3);
      expect(result.current.tapNudge).toBe(false);
    });
  });

  it('a word found in a mode marks the player experienced there, even with no coach shown', () => {
    const first = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), { initialProps: args({ mode: 'dailyWheel' }) });
    first.rerender(args({ mode: 'dailyWheel', wordsFound: 2 }));
    first.unmount();

    const later = renderHook(() => useStuckCoach(args({ mode: 'dailyWheel' })));
    tick(IDLE_MS * 3);
    expect(later.result.current.visible).toBe(false);
  });

  it('stays silent while inactive', () => {
    const { result } = renderHook(() => useStuckCoach(args({ active: false })));
    tick(IDLE_MS * 3);
    expect(result.current.visible).toBe(false);
  });

  it('returns a stable reference across renders when nothing changed', () => {
    const { result, rerender } = renderHook(() => useStuckCoach(args()));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('stays quiet while a mode coach card is on screen, and counts idle only from its dismissal', () => {
    setCoachOnScreen(true);
    const { result } = renderHook(() => useStuckCoach(args()));
    tick(20_000);
    expect(result.current.visible).toBe(false);
    act(() => { setCoachOnScreen(false); vi.advanceTimersByTime(5_000); });
    expect(result.current.visible).toBe(false);
    tick(10_000);
    expect(result.current.stage).toBe('idle-nudge');
  });

  describe('dead-time telemetry (ungated)', () => {
    it('fires once per session after the threshold, even for a coached mode or under a mode coach', () => {
      localStorage.setItem(stuckCoachKey('blast'), 'found');
      setCoachOnScreen(true);
      const onDeadTime = vi.fn();
      const { result, rerender } = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), {
        initialProps: args({ mode: 'blast', sessionKey: 1, deadTime: { enabled: true, thresholdMs: 15_000, onDeadTime } }),
      });
      tick(10_000);
      act(() => result.current.markActivity());
      tick(14_000);
      expect(onDeadTime).not.toHaveBeenCalled();
      tick(2_000);
      expect(onDeadTime).toHaveBeenCalledTimes(1);
      tick(60_000);
      expect(onDeadTime).toHaveBeenCalledTimes(1);

      rerender(args({ mode: 'blast', sessionKey: 2, deadTime: { enabled: true, thresholdMs: 15_000, onDeadTime } }));
      tick(16_000);
      expect(onDeadTime).toHaveBeenCalledTimes(2);
    });

    it('restarts its clock when tracking turns back on (pause, late board)', () => {
      const onDeadTime = vi.fn();
      const { rerender } = renderHook((p: UseStuckCoachArgs) => useStuckCoach(p), {
        initialProps: args({ active: false, deadTime: { enabled: false, thresholdMs: 15_000, onDeadTime } }),
      });
      tick(20_000);
      rerender(args({ active: false, deadTime: { enabled: true, thresholdMs: 15_000, onDeadTime } }));
      tick(2_000);
      expect(onDeadTime).not.toHaveBeenCalled();
      tick(14_000);
      expect(onDeadTime).toHaveBeenCalledTimes(1);
    });

    it('runs while the coach itself is inactive', () => {
      const onDeadTime = vi.fn();
      renderHook(() => useStuckCoach(args({ active: false, deadTime: { enabled: true, thresholdMs: 15_000, onDeadTime } })));
      tick(16_000);
      expect(onDeadTime).toHaveBeenCalledTimes(1);
    });
  });
});
