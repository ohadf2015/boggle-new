import { japaneseLetters, kanjiCompounds, DIFFICULTIES, DEFAULT_DIFFICULTY, AVATAR_COLORS, AVATAR_EMOJIS, AVATAR_IMAGE_IDS } from "./consts";
import { JAPANESE_HIRAGANA_POOL, plantableJapaneseWords } from "@/shared/constants/japaneseLetters";
import type { Language, LetterGrid, GridPosition, Avatar } from "@/types";
import { boardLetterPool, generateTableWithEmbeddedWords, isWordOnBoard, randomGrid } from '@/shared/utils/boardGeneration';

// Import and re-export word normalization functions from shared module
import {
  normalizeHebrewLetter,
  normalizeHebrewWord,
  isValidHebrewLetter,
  filterHebrewWord,
  applyHebrewFinalLetters,
  normalizeWord,
} from '@/shared/utils/wordNormalization';

// Re-export for backwards compatibility
export {
  isWordOnBoard,
  normalizeHebrewLetter,
  normalizeHebrewWord,
  isValidHebrewLetter,
  filterHebrewWord,
  applyHebrewFinalLetters,
  normalizeWord,
};

// Utilities for LexiClash game

/**
 * Generate a random 6-character alphanumeric room code
 * Using 6 characters gives 2.17 billion combinations (36^6)
 * vs 10,000 combinations for 4-digit numeric codes
 */
export function generateRoomCode(): string {
  const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Excludes I, O to avoid confusion
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Generate a random room name
 * Used when host doesn't provide a room name
 */
export function generateRandomRoomName(): string {
  const adjectives = [
    'Swift', 'Epic', 'Mighty', 'Clever', 'Brave', 'Quick', 'Sharp', 'Bright',
    'Lucky', 'Happy', 'Turbo', 'Super', 'Ultra', 'Mega', 'Grand', 'Noble',
    'Wild', 'Bold', 'Pure', 'True', 'Royal', 'Prime', 'Elite', 'Wise',
    'Swift', 'Cool', 'Rare', 'Ace', 'Pro', 'Star', 'Top', 'Best'
  ];

  const nouns = [
    'Wizards', 'Knights', 'Dragons', 'Tigers', 'Eagles', 'Lions', 'Wolves', 'Bears',
    'Hawks', 'Foxes', 'Panthers', 'Vipers', 'Ninjas', 'Samurai', 'Warriors', 'Champions',
    'Legends', 'Heroes', 'Masters', 'Titans', 'Giants', 'Rangers', 'Hunters', 'Seekers',
    'Scouts', 'Raiders', 'Pirates', 'Kings', 'Queens', 'Aces', 'Stars', 'Winners'
  ];

  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];

  return `${adjective} ${noun}`;
}

/**
 * Generate a random avatar with character image and legacy emoji/color
 */
export function generateRandomAvatar(): Avatar {
  return {
    color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)] ?? '#FF6B6B',
    emoji: AVATAR_EMOJIS[Math.floor(Math.random() * AVATAR_EMOJIS.length)] ?? '🎮',
    avatarImage: AVATAR_IMAGE_IDS[Math.floor(Math.random() * AVATAR_IMAGE_IDS.length)]
  };
}

// Hebrew normalization functions imported from @/shared/utils/wordNormalization

export function generateRandomTable(
  rows: number | null = null,
  cols: number | null = null,
  language: Language = 'he',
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

// Generate a Japanese board with embedded Kanji compounds
function generateJapaneseTable(rows: number, cols: number): LetterGrid {
  // Initialize grid with null values
  const grid = Array(rows).fill(null).map(() => Array(cols).fill(null));

  // Calculate how many compounds to embed based on board size
  // Aim for roughly 1 compound per 4-6 cells to ensure good coverage
  const totalCells = rows * cols;
  const targetCompounds = Math.floor(totalCells / 5);

  // Shuffle compounds and pick ones to embed
  const shuffledCompounds = [...kanjiCompounds].sort(() => Math.random() - 0.5);

  // Filter to 2-character compounds for easier embedding (more reliable)
  const twoCharCompounds = shuffledCompounds.filter(w => w.length === 2);
  const threeCharCompounds = shuffledCompounds.filter(w => w.length === 3);

  let embeddedCount = 0;
  const usedCells = new Set<string>();

  // First, try to embed some 3-character compounds
  for (const compound of threeCharCompounds) {
    if (embeddedCount >= Math.floor(targetCompounds * 0.2)) break; // 20% three-char compounds

    if (tryEmbedCompound(grid, compound, rows, cols, usedCells)) {
      embeddedCount++;
    }
  }

  // Then embed 2-character compounds
  for (const compound of twoCharCompounds) {
    if (embeddedCount >= targetCompounds) break;

    if (tryEmbedCompound(grid, compound, rows, cols, usedCells)) {
      embeddedCount++;
    }
  }

  // Fill remaining empty cells with random Kanji
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (grid[i][j] === null) {
        grid[i][j] = japaneseLetters[Math.floor(Math.random() * japaneseLetters.length)];
      }
    }
  }

  return grid;
}

// Try to embed a compound word into the grid
function tryEmbedCompound(
  grid: (string | null)[][],
  compound: string,
  rows: number,
  cols: number,
  usedCells: Set<string>
): boolean {
  const wordLen = compound.length;
  // All 8 directions: horizontal, vertical, and diagonal
  const directions = [
    { dr: 0, dc: 1 },   // horizontal right
    { dr: 0, dc: -1 },  // horizontal left
    { dr: 1, dc: 0 },   // vertical down
    { dr: -1, dc: 0 },  // vertical up
    { dr: 1, dc: 1 },   // diagonal down-right
    { dr: 1, dc: -1 },  // diagonal down-left
    { dr: -1, dc: -1 }, // diagonal up-left
    { dr: -1, dc: 1 },  // diagonal up-right
  ];

  // Shuffle directions for randomness
  const shuffledDirs = directions.sort(() => Math.random() - 0.5);

  // Try random starting positions
  const attempts = 50;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const startRow = Math.floor(Math.random() * rows);
    const startCol = Math.floor(Math.random() * cols);

    for (const dir of shuffledDirs) {
      // Check if word fits in this direction
      const endRow = startRow + (wordLen - 1) * dir.dr;
      const endCol = startCol + (wordLen - 1) * dir.dc;

      if (endRow < 0 || endRow >= rows || endCol < 0 || endCol >= cols) {
        continue;
      }

      // Check if all cells are available (either empty or have matching character)
      let canPlace = true;
      const cellsToUse = [];

      for (let i = 0; i < wordLen; i++) {
        const r = startRow + i * dir.dr;
        const c = startCol + i * dir.dc;
        const cellKey = `${r},${c}`;

        // Check if this cell conflicts
        if (grid[r][c] !== null && grid[r][c] !== compound[i]) {
          canPlace = false;
          break;
        }

        cellsToUse.push({ r, c, char: compound[i], key: cellKey });
      }

      if (canPlace) {
        // Place the word
        for (const cell of cellsToUse) {
          grid[cell.r][cell.c] = cell.char;
          usedCells.add(cell.key);
        }
        return true;
      }
    }
  }

  return false;
}

// NOTE: isWordOnBoard and searchWord functions removed - use @/utils/clientWordValidator instead
// The clientWordValidator version supports all languages, not just Hebrew