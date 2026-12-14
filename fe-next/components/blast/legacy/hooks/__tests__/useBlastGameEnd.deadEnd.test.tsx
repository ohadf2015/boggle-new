import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBlastGameEnd, FINALE_HOLD_MS } from '../useBlastGameEnd';
import { BOARD_SWEEP_EFFECT, boardSweepDurationMs, boardSweepRingCount } from '../../utils/blastBoardSweep';
import type { BlastTileState } from '../../types';

const tile = (row: number, col: number, type: string, isCleared: boolean) =>
  ({ uid: `${row}-${col}`, row, col, type, isCleared, activationEffect: null, hitsRemaining: 1 } as unknown as BlastTileState);

const buildTiles = (): BlastTileState[][] => [
  [tile(0, 0, 'standard', false), tile(0, 1, 'standard', true), tile(0, 2, 'bomb', false)],
  [tile(1, 0, 'standard', false), tile(1, 1, 'diamond', false), tile(1, 2, 'standard', true)],
  [tile(2, 0, 'standard', false), tile(2, 1, 'standard', false), tile(2, 2, 'standard', false)],
];

const makeDeps = (overrides: Record<string, unknown> = {}) => {
  let tileStates = buildTiles();
  const engine = {
    gameState: {
      isComplete: false,
      isDeadEnd: false,
      score: 500,
      wordsFound: ['HELLO'],
      tilesCleared: 2,
      totalTiles: 9,
      ...overrides,
    },
    getResults: vi.fn(() => ({ finalScore: 500 } as any)),
    getLatestState: () => ({ tileStates }),
    setTileStates: vi.fn((fn: (prev: BlastTileState[][]) => BlastTileState[][]) => { tileStates = fn(tileStates); }),
  };
  return {
    engine,
    isMultiplayer: false,
    gridSize: 3,
    waveConfig: undefined,
    objectives: { allObjectivesComplete: false },
    onGameEnd: vi.fn(),
    onWaveComplete: undefined as undefined | ReturnType<typeof vi.fn>,
    maxCombo: 3,
    sounds: { playPathTone: vi.fn() },
    tiles: () => tileStates,
  };
};

describe('useBlastGameEnd — light send-off on a dead board', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('does nothing while the board is neither complete nor dead', () => {
    const deps = makeDeps();
    const { result } = renderHook(() => useBlastGameEnd(deps));
    expect(deps.engine.setTileStates).not.toHaveBeenCalled();
    expect(deps.onGameEnd).not.toHaveBeenCalled();
    expect(result.current.finaleActive).toBe(false);
  });

  it('pops every leftover tile away without clearing it, bombing it or adding any', async () => {
    const deps = makeDeps({ isDeadEnd: true });
    renderHook(() => useBlastGameEnd(deps));

    const flat = deps.tiles().flat();
    expect(flat.filter(t => t.activationEffect === BOARD_SWEEP_EFFECT)).toHaveLength(7);
    // Types are untouched: no tile is turned into a bomb or gold any more.
    expect(flat.map(t => t.type)).toEqual(buildTiles().flat().map(t => t.type));
    // Still only the 2 tiles the player actually blasted count as cleared.
    expect(flat.filter(t => t.isCleared)).toHaveLength(2);
  });

  it('plays one rising note per ripple ring', async () => {
    const deps = makeDeps({ isDeadEnd: true });
    renderHook(() => useBlastGameEnd(deps));
    await act(async () => { await vi.runAllTimersAsync(); });
    const notes = deps.sounds.playPathTone.mock.calls.map(c => c[0]);
    expect(notes).toHaveLength(boardSweepRingCount(3));
    expect(notes).toEqual([...notes].sort((a, b) => a - b));
  });

  it('ends quickly: results right after the sweep and a short banner beat', async () => {
    const deps = makeDeps({ isDeadEnd: true });
    const { result } = renderHook(() => useBlastGameEnd(deps));
    expect(result.current.finaleActive).toBe(true);

    await act(async () => { await vi.advanceTimersByTimeAsync(boardSweepDurationMs(3) + FINALE_HOLD_MS - 20); });
    expect(deps.onGameEnd).not.toHaveBeenCalled();

    await act(async () => { await vi.advanceTimersByTimeAsync(40); });
    expect(deps.onGameEnd).toHaveBeenCalledTimes(1);
    expect(deps.engine.getResults).toHaveBeenCalledWith(3, undefined, undefined, false);
    expect(result.current.finaleActive).toBe(false);
    // The whole ending stays well under the old ~4s bomb finale.
    expect(boardSweepDurationMs(8) + FINALE_HOLD_MS).toBeLessThan(1300);
  });

  it("passes the wave's diamonds and bombs to onWaveComplete so the run can total them", async () => {
    const deps = { ...makeDeps({ isDeadEnd: true, tilesCleared: 9, diamondsCollected: 2, tileTypeClears: { bomb: 3 } }), onWaveComplete: vi.fn() };
    renderHook(() => useBlastGameEnd(deps));
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(deps.onWaveComplete).toHaveBeenCalledWith(500, ['HELLO'], 100, { diamonds: 2, bombs: 3, gems: {} });
  });

  it('waits while a continue is offered, then runs when the offer is declined', async () => {
    const deps = makeDeps({ isDeadEnd: true });
    const { result, rerender } = renderHook(
      ({ defer }: { defer: boolean }) => useBlastGameEnd({ ...deps, deferDeadEndFinale: defer }),
      { initialProps: { defer: true } },
    );
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(deps.engine.setTileStates).not.toHaveBeenCalled();
    expect(deps.onGameEnd).not.toHaveBeenCalled();
    expect(result.current.finaleActive).toBe(false);

    rerender({ defer: false });
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(deps.engine.setTileStates).toHaveBeenCalledTimes(1);
    expect(deps.onGameEnd).toHaveBeenCalledTimes(1);
  });

  it('skips the sweep cleanly when every tile is already cleared', async () => {
    const deps = makeDeps({ isDeadEnd: true });
    deps.engine.getLatestState = () => ({ tileStates: [[tile(0, 0, 'standard', true)]] });
    renderHook(() => useBlastGameEnd(deps));
    await act(async () => { await vi.runAllTimersAsync(); });
    expect(deps.engine.setTileStates).not.toHaveBeenCalled();
    expect(deps.sounds.playPathTone).not.toHaveBeenCalled();
    expect(deps.onGameEnd).toHaveBeenCalledTimes(1);
  });
});
