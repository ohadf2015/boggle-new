/**
 * blastBoardSweep — the light end-of-board send-off.
 *
 * When a board has no words left, the leftover tiles hop and pop away in a
 * ripple that starts at the centre and runs to the corners. No bombs, no
 * shake: a quick, friendly "that's the board" beat before the next screen.
 */
import type { BlastTileState } from '../types';

/** activationEffect value that sends a tile off (see BlastTile + globals.css). */
export const BOARD_SWEEP_EFFECT = 'farewell';

/** One tile's hop-and-pop length (matches `blast-tile-farewell` in globals.css). */
export const BOARD_SWEEP_TILE_MS = 420;

/** Gap between one ring of the ripple and the next. */
export const BOARD_SWEEP_RING_MS = 55;

/** Ring index of a cell: 0 at the centre, rising toward the corners. */
function ringOf(row: number, col: number, gridSize: number): number {
  const mid = (gridSize - 1) / 2;
  return Math.round(Math.hypot(row - mid, col - mid));
}

/** Delay before this cell's tile pops, so the board empties from the middle out. */
export function boardSweepDelayMs(row: number, col: number, gridSize: number): number {
  if (gridSize <= 1) return 0;
  return ringOf(row, col, gridSize) * BOARD_SWEEP_RING_MS;
}

/** Time from the first pop until the last tile is gone. */
export function boardSweepDurationMs(gridSize: number): number {
  if (gridSize <= 0) return 0;
  return boardSweepDelayMs(0, 0, gridSize) + BOARD_SWEEP_TILE_MS;
}

/** Number of ripple rings (centre ring included). */
export function boardSweepRingCount(gridSize: number): number {
  if (gridSize <= 0) return 0;
  return boardSweepDelayMs(0, 0, gridSize) / BOARD_SWEEP_RING_MS + 1;
}

/** Count of tiles still on the board (what the sweep will pop). */
export function countLeftoverTiles(tileStates: BlastTileState[][]): number {
  let n = 0;
  for (const row of tileStates) for (const tile of row) if (tile && !tile.isCleared) n++;
  return n;
}

/**
 * Mark every leftover tile for the send-off. Tiles keep `isCleared: false`, so
 * clear %, gems and score still count only what the player actually blasted.
 */
export function markBoardSweep(tileStates: BlastTileState[][]): BlastTileState[][] {
  return tileStates.map(row => row.map(tile => (
    tile && !tile.isCleared ? { ...tile, activationEffect: BOARD_SWEEP_EFFECT } : tile
  )));
}
