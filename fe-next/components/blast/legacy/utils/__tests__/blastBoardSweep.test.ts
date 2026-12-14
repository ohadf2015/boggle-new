import { describe, it, expect } from 'vitest';
import {
  BOARD_SWEEP_EFFECT,
  BOARD_SWEEP_RING_MS,
  BOARD_SWEEP_TILE_MS,
  boardSweepDelayMs,
  boardSweepDurationMs,
  boardSweepRingCount,
  countLeftoverTiles,
  markBoardSweep,
} from '../blastBoardSweep';
import type { BlastTileState } from '../../types';

const tile = (row: number, col: number, isCleared = false): BlastTileState =>
  ({ uid: `${row}-${col}`, row, col, type: 'standard', isCleared, activationEffect: null, hitsRemaining: 1 } as BlastTileState);

describe('blastBoardSweep', () => {
  it('pops the centre first and the corners last', () => {
    const size = 7;
    const centre = boardSweepDelayMs(3, 3, size);
    const edge = boardSweepDelayMs(0, 3, size);
    const corner = boardSweepDelayMs(0, 0, size);
    expect(centre).toBe(0);
    expect(edge).toBeGreaterThan(centre);
    expect(corner).toBeGreaterThan(edge);
  });

  it('is symmetric, so the ripple reads the same in RTL', () => {
    expect(boardSweepDelayMs(1, 0, 6)).toBe(boardSweepDelayMs(1, 5, 6));
    expect(boardSweepDelayMs(0, 2, 6)).toBe(boardSweepDelayMs(5, 3, 6));
  });

  it('stays quick on the biggest boards (well under a second)', () => {
    expect(boardSweepDurationMs(8)).toBeLessThan(800);
    expect(boardSweepDurationMs(8)).toBe(boardSweepDelayMs(0, 0, 8) + BOARD_SWEEP_TILE_MS);
    expect(boardSweepDelayMs(0, 0, 8) % BOARD_SWEEP_RING_MS).toBe(0);
  });

  it('counts the ripple rings from the centre to the corner', () => {
    expect(boardSweepRingCount(1)).toBe(1);
    expect(boardSweepRingCount(7)).toBe(boardSweepDelayMs(0, 0, 7) / BOARD_SWEEP_RING_MS + 1);
    expect(boardSweepRingCount(0)).toBe(0);
  });

  it('handles empty and single-cell boards', () => {
    expect(boardSweepDurationMs(0)).toBe(0);
    expect(boardSweepDelayMs(0, 0, 1)).toBe(0);
  });

  it('marks only leftover tiles and never counts them as cleared', () => {
    const board = [[tile(0, 0), tile(0, 1, true)], [tile(1, 0), tile(1, 1)]];
    const swept = markBoardSweep(board);
    expect(swept[0][0].activationEffect).toBe(BOARD_SWEEP_EFFECT);
    expect(swept[0][1].activationEffect).toBeNull();
    expect(swept.flat().filter(t => t.isCleared)).toHaveLength(1);
    expect(countLeftoverTiles(board)).toBe(3);
    expect(board[0][0].activationEffect).toBeNull();
  });
});
