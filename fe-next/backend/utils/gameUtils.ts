/**
 * Game Utilities for Backend
 * CommonJS version of frontend utils for use in backend handlers
 */

import type { Language, LetterGrid, DifficultyLevel, Avatar } from '@/shared/types';

// Import shared constants
import {
  AVATAR_COLORS,
  AVATAR_EMOJIS,
  DIFFICULTIES,
  DEFAULT_DIFFICULTY,
  generateRandomAvatar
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
// Type Definitions
// ==========================================

// ==========================================
// Letter Constants (language-specific)
// ==========================================

export const swedishLetters: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'.split('');

export { boardLetterPool, hebrewLetters, russianLetterPool, russianLetters, swedishLetterPool, normalizeLetterForBoard };

// Spanish letters - standard Latin alphabet plus Ñ and accented vowels
const spanishBaseLetters: string[] = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
export const spanishAccentedLetters: string[] = ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ü'];
export const spanishLetters: string[] = [...spanishBaseLetters, ...spanishAccentedLetters];

export const spanishLetterPool: string[] = SPANISH_LETTER_POOL;

export const kanjiCompounds: string[] = [
  "日本", "本人", "本日", "日中", "人口", "人生", "人物",
  "年月", "年金", "月日", "月光", "火山", "火力", "水中",
  "水道", "木目", "金色", "土地", "一人", "一本", "一日",
  "大人", "大国", "大小", "大学", "小人", "中国", "中心",
  "上下", "上手", "下手", "左右", "前後", "内外", "高山",
  "長男", "新人", "古本", "明日", "強力", "生物", "男女",
  "父母", "兄弟", "友人", "王国", "天地", "山川", "海空"
];

// Re-exported from the shared single source of truth (see import above) so existing
// importers of `gameUtils` keep working while frontend/API/build all share one pool.
export { japaneseHiraganaFrequency };

// Valid Hebrew letters set for filtering
const validHebrewLettersSet = new Set<string>([
  'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י',
  'כ', 'ך', 'ל', 'מ', 'ם', 'נ', 'ן', 'ס', 'ע', 'פ',
  'ף', 'צ', 'ץ', 'ק', 'ר', 'ש', 'ת'
]);

// Valid Spanish letters set for filtering (includes accented vowels)
export const validSpanishLettersSet = new Set<string>([
  'A', 'Á', 'B', 'C', 'D', 'E', 'É', 'F', 'G', 'H', 'I', 'Í',
  'J', 'K', 'L', 'M', 'N', 'Ñ', 'O', 'Ó', 'P', 'Q', 'R', 'S',
  'T', 'U', 'Ú', 'Ü', 'V', 'W', 'X', 'Y', 'Z',
  'a', 'á', 'b', 'c', 'd', 'e', 'é', 'f', 'g', 'h', 'i', 'í',
  'j', 'k', 'l', 'm', 'n', 'ñ', 'o', 'ó', 'p', 'q', 'r', 's',
  't', 'u', 'ú', 'ü', 'v', 'w', 'x', 'y', 'z'
]);

// ==========================================
// Utility Functions
// ==========================================

/**
 * Filter a Hebrew word to only include valid letters
 */
export function filterHebrewWord(word: string): string {
  return word.split('').filter(char => validHebrewLettersSet.has(char)).join('');
}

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
  generateRandomAvatar,
  AVATAR_COLORS,
  AVATAR_EMOJIS,
  DIFFICULTIES,
  DEFAULT_DIFFICULTY
};

export type { Avatar, Language, LetterGrid, DifficultyLevel };
