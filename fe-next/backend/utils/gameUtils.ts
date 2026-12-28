/**
 * Game Utilities for Backend
 * CommonJS version of frontend utils for use in backend handlers
 */

import type { Language, LetterGrid, DifficultyLevel, Avatar } from '@/shared/types';

// Import shared constants
import {
  DIFFICULTIES,
  DEFAULT_DIFFICULTY
} from './consts';

import { normalizeWord } from '@/shared/utils/wordNormalization';
import {
  boardLetterPool,
  generateTableWithEmbeddedWords,
  hebrewLetters,
  russianLetterPool,
  russianLetters,
  normalizeLetterForBoard,
  randomGrid,
  swedishLetterPool,
} from '@/shared/utils/boardGeneration';

// Japanese hiragana board pool — single source of truth shared with the frontend
// grid, /api/dictionary-words, serverDicts validation, and the ja.dict.gz build.
import { japaneseHiraganaFrequency, JAPANESE_HIRAGANA_POOL, plantableJapaneseWords } from '@/shared/constants/japaneseLetters';
import { ENGLISH_LETTER_POOL } from '@/shared/constants/englishLetters';
import { SPANISH_LETTER_POOL } from '@/shared/constants/spanishLetters';

// ==========================================
// Letter Constants (language-specific)
// ==========================================

export { boardLetterPool, hebrewLetters, russianLetterPool, russianLetters, swedishLetterPool, normalizeLetterForBoard };


export const spanishLetterPool: string[] = SPANISH_LETTER_POOL;

// Re-exported from the shared single source of truth (see import above) so existing
// importers of `gameUtils` keep working while frontend/API/build all share one pool.
export { japaneseHiraganaFrequency };

// ==========================================
// Grid Generation
// ==========================================

/**
 * Generate a random letter grid
 */
export function generateRandomTable(
  rows: number | null = null,
  cols: number | null = null,
  language: Language = 'en',
  wordsToEmbed: string[] = []
): LetterGrid {
  // Use default difficulty if no rows/cols specified
  if (rows === null || cols === null) {
    rows = DIFFICULTIES[DEFAULT_DIFFICULTY].rows;
    cols = DIFFICULTIES[DEFAULT_DIFFICULTY].cols;
  }

  if (language === 'ja') {
    const kanaWords = plantableJapaneseWords(wordsToEmbed);
    return kanaWords.length > 0
      ? generateTableWithEmbeddedWords(rows, cols, JAPANESE_HIRAGANA_POOL, kanaWords, language)
      : generateJapaneseTable(rows, cols);
  }
  const letters = boardLetterPool(language);

  // If we have words to embed, use enhanced generation
  if (wordsToEmbed && wordsToEmbed.length > 0) {
    return generateTableWithEmbeddedWords(rows, cols, letters, wordsToEmbed, language);
  }

  return randomGrid(rows, cols, letters);
}

/**
 * Generate a Japanese board as a frequency-weighted HIRAGANA grid.
 *
 * Mirrors the random-fill model used for en/sv/es (a Boggle board is random; the
 * dictionary supplies findability). Replaces the previous kanji grid, which could
 * only surface ~3 pre-planted compounds per board — not a word game. Validation
 * against the hiragana dictionary makes traced kana words discoverable.
 */
export function generateJapaneseTable(rows: number, cols: number): LetterGrid {
  return randomGrid(rows, cols, JAPANESE_HIRAGANA_POOL);
}

// ==========================================
// Exports
// ==========================================

export {
  DIFFICULTIES,
  DEFAULT_DIFFICULTY
};

export type { Avatar, Language, LetterGrid, DifficultyLevel };
