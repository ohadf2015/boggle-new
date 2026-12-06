/**
 * Pure detectors for the secret board gestures (hidden achievements). They read
 * only the shape of one released path on the board, so every letter-grid mode
 * can run them on release without knowing anything about words or scoring.
 * Dedup lives in hiddenAchievementState; these just say what the shape is.
 */

import type { HiddenAchievementId } from './hiddenAchievements';

export interface BoardCell {
  row: number;
  col: number;
}

export interface BoardSecretContext {
  path: ReadonlyArray<BoardCell>;
  rows: number;
  cols: number;
}

export const SNAKE_MIN_LETTERS = 15;
export const TAP_HAPPY_TAPS = 10;
/** Longest gap between two taps that still counts as "in a row". */
export const TAP_HAPPY_GAP_MS = 900;

const key = (c: BoardCell) => `${c.row}-${c.col}`;

function isEdge(c: BoardCell, rows: number, cols: number): boolean {
  return c.row === 0 || c.col === 0 || c.row === rows - 1 || c.col === cols - 1;
}

function edgeCount(rows: number, cols: number): number {
  return rows < 2 || cols < 2 ? rows * cols : 2 * (rows + cols) - 4;
}

function circlesOneLetter(path: ReadonlyArray<BoardCell>): boolean {
  if (path.length !== 8) return false;
  const rows = path.map((c) => c.row);
  const cols = path.map((c) => c.col);
  const minR = Math.min(...rows);
  const minC = Math.min(...cols);
  if (Math.max(...rows) - minR !== 2 || Math.max(...cols) - minC !== 2) return false;
  const centre = { row: minR + 1, col: minC + 1 };
  return path.every((c) => !(c.row === centre.row && c.col === centre.col));
}

function isCornerToCorner(path: ReadonlyArray<BoardCell>, rows: number, cols: number): boolean {
  if (path.length < 2 || rows < 2 || cols < 2) return false;
  const a = path[0];
  const b = path[path.length - 1];
  const corner = (c: BoardCell) => (c.row === 0 || c.row === rows - 1) && (c.col === 0 || c.col === cols - 1);
  return corner(a) && corner(b) && a.row !== b.row && a.col !== b.col;
}

function isStraightLine(path: ReadonlyArray<BoardCell>, rows: number, cols: number): boolean {
  if (path.length < 2) return false;
  const oneRow = path.every((c) => c.row === path[0].row);
  const oneCol = path.every((c) => c.col === path[0].col);
  return (oneRow && path.length === cols) || (oneCol && path.length === rows);
}

export function detectBoardSecrets({ path, rows, cols }: BoardSecretContext): HiddenAchievementId[] {
  const ids: HiddenAchievementId[] = [];
  if (!path?.length || rows < 2 || cols < 2) return ids;
  const unique = new Set(path.map(key));
  if (unique.size !== path.length) return ids;

  const edges = edgeCount(rows, cols);
  if (path.length === edges && path.every((c) => isEdge(c, rows, cols))) ids.push('ring_master');
  if (path.length === rows * cols) ids.push('board_sweep');
  if (circlesOneLetter(path)) ids.push('around_the_block');
  if (isCornerToCorner(path, rows, cols)) ids.push('corner_to_corner');
  if (isStraightLine(path, rows, cols)) ids.push('straight_line');
  if (path.length >= SNAKE_MIN_LETTERS) ids.push('snake');
  return ids;
}

/**
 * Counts taps on one letter. Returns true on the tap that completes a run of
 * TAP_HAPPY_TAPS on the same letter with no long pause, then starts again.
 */
export function createTapHappyCounter(): (cell: BoardCell, atMs: number) => boolean {
  let lastKey = '';
  let lastAt = -Infinity;
  let run = 0;
  return (cell, atMs) => {
    const k = key(cell);
    run = k === lastKey && atMs - lastAt <= TAP_HAPPY_GAP_MS ? run + 1 : 1;
    lastKey = k;
    lastAt = atMs;
    if (run >= TAP_HAPPY_TAPS) {
      run = 0;
      lastKey = '';
      return true;
    }
    return false;
  };
}
