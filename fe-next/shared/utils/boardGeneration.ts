/**
 * Letter-grid placement and path checking, shared by the server deal and the client deal.
 * Each side picks its own tile pool and Japanese fallback; the placement is one implementation.
 */
import type { Language, LetterGrid } from '@/shared/types';
import { boardSeedWord, normalizeWord } from '@/shared/utils/wordNormalization';
import { placeWordPath } from '@/shared/utils/boardWordPath';
import { JAPANESE_HIRAGANA_POOL } from '@/shared/constants/japaneseLetters';
import { ENGLISH_LETTER_POOL } from '@/shared/constants/englishLetters';
import { SPANISH_LETTER_POOL } from '@/shared/constants/spanishLetters';

export const hebrewLetters: string[] = [
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"
];

// Russian (Cyrillic) — board uses UPPERCASE to match the en/sv/es convention;
// the dictionary is lowercase and validation lowercases the guess (Russian has
// case, unlike Hebrew/Japanese). Hard sign Ъ is excluded from the board: it
// never starts a word and is ~0.04% frequency — a pure dead tile.
export const russianLetters: string[] =
  'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ'.split('');

// Frequency-weighted pool for board generation (counts ≈ Russian letter
// frequency %), so common vowels/consonants surface more often → playable
// boards. Same approach as spanishLetterPool. Verified end-to-end in Phase 5
// (board renders Cyrillic + a real Russian word validates).
export const russianLetterPool: string[] = (() => {
  const weights: Record<string, number> = {
    О: 11, Е: 8, А: 8, И: 7, Н: 7, Т: 6, С: 5, Р: 5, В: 5, Л: 4,
    К: 3, М: 3, Д: 3, П: 3, У: 3, Я: 2, Ы: 2, Ь: 2, Г: 2, З: 2, Б: 2,
    Ч: 1, Й: 1, Х: 1, Ж: 1, Ш: 1, Ю: 1, Ц: 1, Щ: 1, Э: 1, Ф: 1,
    // Ё is intentionally absent: it folds to Е (ё→е) at validate time so the
    // board never shows a tile that can't form a stored word.
  };
  const pool: string[] = [];
  for (const [letter, count] of Object.entries(weights)) {
    for (let i = 0; i < count; i++) pool.push(letter);
  }
  return pool;
})();

// Counts ≈ Swedish letter frequency %; Q/W/Z are near-absent in Swedish words, so they would be dead tiles.
export const swedishLetterPool: string[] = Object.entries({
  E: 10, A: 9, N: 8, R: 8, T: 8, S: 7, I: 6, L: 5, D: 5, O: 5, M: 4, K: 3, G: 3,
  V: 2, H: 2, F: 2, U: 2, P: 2, B: 2, Ä: 2, Å: 2, Ö: 2, C: 1, J: 1, Y: 1, X: 1,
}).flatMap(([letter, count]) => Array<string>(count).fill(letter));

/**
 * Normalize letter for board display based on language
 * For Hebrew, converts final letters to regular letters
 */
export function normalizeLetterForBoard(letter: string, language: Language): string {
  if (language === 'en' || language === 'sv' || language === 'es') {
    return letter.toUpperCase();
  }
  if (language === 'he') {
    return normalizeWord(letter, 'he');
  }
  return letter;
}

// ==========================================
// Word Validation for Board Verification
// ==========================================

/**
 * Build a map of letter positions on the board for efficient path finding
 */
function makePositionsMap(board: LetterGrid, language: Language): Map<string, [number, number][]> {
  const positions = new Map<string, [number, number][]>();
  if (!board || board.length === 0) return positions;

  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[0].length; j++) {
      const ch = normalizeWord(String(board[i][j]), language);
      if (!positions.has(ch)) positions.set(ch, []);
      positions.get(ch)!.push([i, j]);
    }
  }
  return positions;
}

/**
 * DFS search for word path on board with 8-directional adjacency
 */
function searchWordOnBoard(
  board: LetterGrid,
  word: string,
  row: number,
  col: number,
  index: number,
  visited: Set<string>,
  language: Language
): boolean {
  if (index === word.length) return true;

  if (row < 0 || row >= board.length || col < 0 || col >= board[0].length) return false;

  const cellKey = `${row},${col}`;
  if (visited.has(cellKey)) return false;

  const cellNormalized = normalizeWord(board[row][col], language);
  if (cellNormalized !== word[index]) return false;

  visited.add(cellKey);

  const allDirections: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  for (const [dx, dy] of allDirections) {
    if (searchWordOnBoard(board, word, row + dx, col + dy, index + 1, visited, language)) {
      visited.delete(cellKey);
      return true;
    }
  }

  visited.delete(cellKey);
  return false;
}

/**
 * Check if a word exists on the board as a valid path (8-directional)
 */
export function isWordOnBoard(word: string, letterGrid: LetterGrid, language: Language): boolean {
  if (!letterGrid || !word || letterGrid.length === 0) return false;

  const wordNormalized = normalizeWord(word, language);
  const posMap = makePositionsMap(letterGrid, language);
  const startPositions = posMap.get(wordNormalized[0]) || [];

  for (const [startRow, startCol] of startPositions) {
    if (searchWordOnBoard(letterGrid, wordNormalized, startRow, startCol, 0, new Set(), language)) {
      return true;
    }
  }

  return false;
}

// Maximum number of board generation attempts
const MAX_BOARD_GENERATION_ATTEMPTS = 5;
// Rounds of both deal orders compared for lesson-word coverage before taking the best verified board.
const COVERAGE_ROUNDS = 2;

// ==========================================
// Grid Generation
// ==========================================

/**
 * Generate a table with embedded words and verify they exist on board
 */
export function generateTableWithEmbeddedWords(
  rows: number,
  cols: number,
  letters: string | string[],
  wordsToEmbed: string[],
  language: Language
): LetterGrid {
  const cleanedWords = wordsToEmbed.map(w => boardSeedWord(w, language)).filter(w => /^\p{L}{2,}$/u.test(w));

  const sortedWords = [...cleanedWords].sort((a, b) => b.length - a.length);
  // Longest-first alone lets two or three long terms fill the board and crowd out the rest of the list.
  const shortestFirst = [...sortedWords].reverse();

  const totalCells = rows * cols;
  const targetWords = Math.min(sortedWords.length, Math.max(4, Math.floor(totalCells / 3)));
  const lettersArray = typeof letters === 'string' ? letters.split('') : letters;

  // Try both orders a few times and keep the verified board that carries the most lesson words.
  let best: { grid: LetterGrid; count: number } | null = null;
  for (let attempt = 0; attempt < MAX_BOARD_GENERATION_ATTEMPTS; attempt++) {
    // Once a verified board is in hand, two rounds of both orders are enough; more only costs deal time.
    if (best && attempt >= COVERAGE_ROUNDS) break;
    for (const order of [sortedWords, shortestFirst]) {
      const result = attemptGenerateBoard(rows, cols, order, targetWords, lettersArray, language);

      // Verify that embedded words can actually be found on the board
      const missingWords = result.embeddedWords.filter(word => !isWordOnBoard(word, result.grid, language));
      if (missingWords.length > 0) continue;

      if (!best || result.embeddedWords.length > best.count) {
        best = { grid: result.grid, count: result.embeddedWords.length };
      }
      if (best.count >= targetWords) return best.grid;
    }
  }
  if (best) return best.grid;

  // Fallback: generate a verified board
  return generateVerifiedBoard(rows, cols, sortedWords, lettersArray, language);
}

/**
 * Single attempt to generate a board with embedded words
 */
function attemptGenerateBoard(
  rows: number,
  cols: number,
  sortedWords: string[],
  targetWords: number,
  lettersArray: string[],
  language: Language
): { grid: LetterGrid; embeddedWords: string[] } {
  const grid: (string | null)[][] = Array(rows).fill(null).map(() => Array(cols).fill(null));
  const usedCells = new Set<string>();
  const embeddedWords: string[] = [];

  let embeddedCount = 0;
  for (const word of sortedWords) {
    if (embeddedCount >= targetWords) break;
    if (word.length > rows * cols) continue;

    if (tryEmbedWord(grid, word, rows, cols, usedCells, language)) {
      embeddedWords.push(word);
      embeddedCount++;
    }
  }

  // Fill remaining empty cells
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (grid[i][j] === null) {
        grid[i][j] = lettersArray[Math.floor(Math.random() * lettersArray.length)];
      }
    }
  }

  return { grid: grid as LetterGrid, embeddedWords };
}

/**
 * Generate a verified board where each word is confirmed to exist after embedding
 */
function generateVerifiedBoard(
  rows: number,
  cols: number,
  sortedWords: string[],
  lettersArray: string[],
  language: Language
): LetterGrid {
  const grid: (string | null)[][] = Array(rows).fill(null).map(() => Array(cols).fill(null));
  const usedCells = new Set<string>();

  for (const word of sortedWords) {
    if (word.length > rows * cols) continue;

    const gridCopy = grid.map(row => [...row]);
    const usedCellsCopy = new Set(usedCells);

    if (tryEmbedWord(gridCopy, word, rows, cols, usedCellsCopy, language)) {
      const testGrid: LetterGrid = gridCopy.map(row =>
        row.map(cell => cell ?? lettersArray[Math.floor(Math.random() * lettersArray.length)])
      );

      if (isWordOnBoard(word, testGrid, language)) {
        for (let i = 0; i < rows; i++) {
          for (let j = 0; j < cols; j++) {
            if (gridCopy[i][j] !== null) {
              grid[i][j] = gridCopy[i][j];
            }
          }
        }
        usedCellsCopy.forEach(cell => usedCells.add(cell));
      }
    }
  }

  // Fill remaining empty cells
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (grid[i][j] === null) {
        grid[i][j] = lettersArray[Math.floor(Math.random() * lettersArray.length)];
      }
    }
  }

  return grid as LetterGrid;
}

/** Snakes `word` onto the grid (shared with the other deal, see shared/utils/boardWordPath). */
function tryEmbedWord(grid: (string | null)[][], word: string, _rows: number, _cols: number, usedCells: Set<string>, language: Language): boolean {
  const path = placeWordPath(grid, word, (ch) => normalizeLetterForBoard(ch, language));
  path?.forEach((p) => usedCells.add(`${p.r},${p.c}`));
  return path !== null;
}

/** Each language's own weighted tile pool; unknown languages get English, never Hebrew. */
export function boardLetterPool(language: string): string[] {
  switch (language) {
    case 'sv': return swedishLetterPool;
    case 'es': return SPANISH_LETTER_POOL;
    case 'ru': return russianLetterPool;
    case 'ja': return JAPANESE_HIRAGANA_POOL;
    case 'he': return hebrewLetters;
    default: return ENGLISH_LETTER_POOL;
  }
}

export function randomGrid(rows: number, cols: number, letters: readonly string[]): LetterGrid {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => letters[Math.floor(Math.random() * letters.length)]),
  );
}
