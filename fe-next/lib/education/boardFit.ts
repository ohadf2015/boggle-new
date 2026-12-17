/**
 * How many of a teacher's lesson words a live board is likely to carry. Deals a few
 * boards with the same generator the server uses, so a list of long terms is flagged
 * before the round, not after students hunt for words that are not there.
 */

import type { Language } from '@/shared/types';
import { boardLetterPool, generateTableWithEmbeddedWords, isWordOnBoard } from '@/shared/utils/boardGeneration';
import { boardSeedWord } from '@/shared/utils/wordNormalization';
import { PREVIEW_BOARD_DIMS, type PreviewBoardSize } from '@/lib/education/previewBoard';

export interface BoardFitEstimate {
  total: number;
  /** Rounded average of lesson words on one board. */
  fit: number;
  /** Words on fewer than half of the sample boards, as the teacher wrote them. */
  rarelyOnBoard: string[];
}

const DEALS = 4;
const MIN_WORDS_TO_WARN = 6;

export function estimateBoardFit(words: readonly string[], language: string, size: PreviewBoardSize, deals = DEALS): BoardFitEstimate {
  const lang = language as Language;
  const list = [...new Set(words.map((w) => w.trim()).filter(Boolean))];
  if (list.length === 0) return { total: 0, fit: 0, rarelyOnBoard: [] };
  const { rows, cols } = PREVIEW_BOARD_DIMS[size] ?? PREVIEW_BOARD_DIMS.medium;
  const seeds = list.map((w) => boardSeedWord(w, lang));
  const hits = new Array<number>(list.length).fill(0);
  for (let i = 0; i < deals; i++) {
    const grid = generateTableWithEmbeddedWords(rows, cols, boardLetterPool(lang), list, lang);
    seeds.forEach((seed, j) => {
      if (seed && isWordOnBoard(seed, grid, lang)) hits[j] += 1;
    });
  }
  const placed = hits.reduce((a, b) => a + b, 0);
  return {
    total: list.length,
    fit: Math.round(placed / deals),
    rarelyOnBoard: list.filter((_, j) => hits[j] * 2 < deals),
  };
}

/** Warn when a real list leaves at least a third of its words off a typical board. */
export function shouldWarnBoardFit(fit: BoardFitEstimate): boolean {
  return fit.total >= MIN_WORDS_TO_WARN && fit.fit <= Math.floor((fit.total * 2) / 3);
}
