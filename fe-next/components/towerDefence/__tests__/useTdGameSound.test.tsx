import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

const sfx = { play: vi.fn(), onEvents: vi.fn(), setPaused: vi.fn(), reset: vi.fn(), muted: false, toggleMute: vi.fn() };
vi.mock('../useTdSfx', () => ({ useTdSfx: () => sfx }));

const { useTdGame } = await import('../useTdGame');
const { SAMPLE_WORDS } = await import('../sampleWords');

const strike = (g: { current: ReturnType<typeof useTdGame> }) => {
  g.current.game.current.phase = 'wave';
  g.current.game.current.meter = g.current.game.current.meterMax;
  act(() => g.current.onEvents([{ type: 'meterFull' }]));
  act(() => g.current.strike());
};

describe('useTdGame sound wiring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('Given pause and resume, then the battle music is told both', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    act(() => result.current.togglePause());
    expect(sfx.setPaused).toHaveBeenLastCalledWith(true);
    act(() => result.current.togglePause());
    expect(sfx.setPaused).toHaveBeenLastCalledWith(false);
  });

  it('Given the strike card opens, then slow-in plays once; and when a wrong answer closes it, slow-out plays', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    strike(result);
    expect(sfx.play.mock.calls.filter(([n]) => n === 'slowIn')).toHaveLength(1);
    const card = result.current.card!;
    if (card.step !== 'ask') throw new Error('expected a question');
    act(() => result.current.pick(card.choices.find((c) => c !== card.answer.word)!));
    expect(sfx.play.mock.calls.filter(([n]) => n === 'slowOut')).toHaveLength(0);
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.card).toBeNull();
    expect(sfx.play.mock.calls.filter(([n]) => n === 'slowOut')).toHaveLength(1);
    vi.useRealTimers();
  });

  it('Given a full meter without a strike, then no slow-motion sound plays', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    result.current.game.current.phase = 'wave';
    act(() => result.current.onEvents([{ type: 'meterFull' }]));
    expect(sfx.play.mock.calls.some(([n]) => n === 'slowIn')).toBe(false);
  });

  it('Given a restart, then the music resets so it starts cleanly with the next wave', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    act(() => result.current.restart());
    expect(sfx.reset).toHaveBeenCalled();
  });
});
