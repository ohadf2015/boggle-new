import { calculateWordScore } from '@/shared/utils/scoring';

/** The 5×5 board the page shows, and the words its worked example traces on it. */
export const EXAMPLE_BOARD: string[][] = [
  ['T', 'R', 'A', 'P', 'S'],
  ['E', 'S', 'T', 'N', 'E'],
  ['O', 'L', 'I', 'A', 'R'],
  ['P', 'M', 'A', 'D', 'G'],
  ['I', 'N', 'G', 'E', 'O'],
];

export interface ExampleWord {
  word: string;
  /** [row, column] of each letter, from the top left. */
  path: [number, number][];
  how: string;
}

export const EXAMPLE_WORDS: ExampleWord[] = [
  { word: 'TRAP', path: [[0, 0], [0, 1], [0, 2], [0, 3]], how: 'Straight along the top row, side to side' },
  { word: 'SLIM', path: [[1, 1], [2, 1], [2, 2], [3, 1]], how: 'Down, right, then back down through a corner' },
  { word: 'TRAPS', path: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], how: 'TRAP plus the S beside it' },
  { word: 'SLIDE', path: [[1, 1], [2, 1], [2, 2], [3, 3], [4, 3]], how: 'Down, right, through a corner, then down' },
];

/** Points for a plain word of this length, with no combo or bonus. */
export function pointsForLength(length: number): number {
  return calculateWordScore('x'.repeat(length));
}
