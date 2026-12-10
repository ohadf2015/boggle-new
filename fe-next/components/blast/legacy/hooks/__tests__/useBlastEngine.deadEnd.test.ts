// @vitest-environment happy-dom
import { renderHook, act, cleanup } from '@testing-library/react';
import { useBlastEngine } from '../useBlastEngine';
import type { BlastGameConfig, BlastTileState } from '../../types';
import type { LetterGrid } from '@/shared/types/game';

const DEAD_GRID: LetterGrid = Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => 'X'));

vi.mock('@/components/singleplayer/game/hooks/useGridInit', () => ({
  useGridInit: () => ({ grid: DEAD_GRID, setGrid: vi.fn(), gridRef: { current: DEAD_GRID } }),
}));

// Any two-letter word without an X is valid, so the all-X board is dead but a re-roll can rescue it.
vi.mock('@/hooks/useDictionaryCache', () => ({
  useDictionaryCache: () => ({ checkWord: (w: string) => w.length === 2 && !/x/i.test(w), isLoaded: true }),
}));

const config: BlastGameConfig = { gridSize: 6, specialTileChance: 0, language: 'en', difficulty: 'medium', boardClearMode: 'shrink' };

function tiles(live: (r: number, c: number) => boolean): BlastTileState[][] {
  return Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => (
    { uid: `u-${r}-${c}`, row: r, col: c, type: 'standard', isCleared: !live(r, c), activationEffect: null, hitsRemaining: 0 } as BlastTileState
  )));
}
const FULL = tiles(() => true);
const SCATTERED = tiles((r, c) => (r === 0 && c === 0) || (r === 5 && c === 5));

beforeEach(() => vi.useFakeTimers());
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('useBlastEngine — a dead board', () => {
  it('Given only lone tiles remain, When the board goes dead, Then the wave ends at once with no shuffle offer to wait on', () => {
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: false, initialTileStates: SCATTERED }));
    act(() => { vi.advanceTimersByTime(1600); });
    expect(result.current.gameState.isDeadEnd).toBe(true);
  });

  it('Given a solo board a re-roll can rescue, When the player does not tap Shuffle, Then the game shuffles for them instead of ending the wave', () => {
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: false, initialTileStates: FULL }));
    act(() => { vi.advanceTimersByTime(1600); });
    expect(result.current.noWordsRemaining).toBe(true);
    act(() => { vi.advanceTimersByTime(2100); });
    expect(result.current.gameState.isDeadEnd).toBe(false);
    expect(result.current.grid).not.toEqual(DEAD_GRID);
  });

  it('Given a multiplayer board the server owns, When the player taps Shuffle, Then it asks for a fresh board without playing the dead-end ending', () => {
    const onRequestShuffle = vi.fn();
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: true, serverOwnsBoard: true, onRequestShuffle, blastSeed: 1, initialTileStates: FULL, mpInitialGrid: DEAD_GRID }));
    act(() => result.current.shuffleGrid());
    expect(onRequestShuffle).toHaveBeenCalledTimes(1);
    expect(result.current.grid).toEqual(DEAD_GRID);
    expect(result.current.gameState.isDeadEnd).toBe(false);
  });

  it('Given an MP board with only lone tiles, When it goes dead, Then the server is asked for a fresh board instead of ending the round', () => {
    const onRequestShuffle = vi.fn();
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: true, serverOwnsBoard: true, onRequestShuffle, blastSeed: 1, initialTileStates: SCATTERED, mpInitialGrid: DEAD_GRID }));
    act(() => { vi.advanceTimersByTime(1600); });
    expect(result.current.gameState.isDeadEnd).toBe(false);
    act(() => { vi.advanceTimersByTime(2100); });
    expect(onRequestShuffle).toHaveBeenCalledTimes(1);
  });

  it('Given the round is paused, When the board sits dead, Then nothing shuffles for the player', () => {
    const onRequestShuffle = vi.fn();
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: true, serverOwnsBoard: true, onRequestShuffle, paused: true, blastSeed: 1, initialTileStates: FULL, mpInitialGrid: DEAD_GRID }));
    act(() => { vi.advanceTimersByTime(1600); });
    act(() => { vi.advanceTimersByTime(3000); });
    expect(result.current.noWordsRemaining).toBe(true);
    expect(onRequestShuffle).not.toHaveBeenCalled();
  });

  it('Given a cascade is still falling, When the 2s pass, Then the auto shuffle waits for it', () => {
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: false, initialTileStates: FULL }));
    act(() => { vi.advanceTimersByTime(1600); });
    expect(result.current.noWordsRemaining).toBe(true);
    act(() => { result.current.startCascade(); });
    expect(result.current.isCascading).toBe(true);
    act(() => { vi.advanceTimersByTime(2100); });
    expect(result.current.grid).toEqual(DEAD_GRID);
    act(() => { result.current.stopCascade(); });
    act(() => { vi.advanceTimersByTime(2100); });
    expect(result.current.grid).not.toEqual(DEAD_GRID);
  });

  it('Given a quick-play round on the MP engine with no server behind it, When the player taps Shuffle, Then the letters re-roll and the round goes on', () => {
    const { result } = renderHook(() => useBlastEngine(config, { isMultiplayer: true, blastSeed: 1, initialTileStates: FULL, mpInitialGrid: DEAD_GRID }));
    act(() => result.current.shuffleGrid());
    expect(result.current.grid).not.toEqual(DEAD_GRID);
    expect(result.current.gameState.isDeadEnd).toBe(false);
  });
});
