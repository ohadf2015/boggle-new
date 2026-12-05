'use client';

import { useMemo } from 'react';
import { findWordPath } from '@/utils/wordPathFinder';
import type { Language, LetterGrid } from '@/types';
import type { StuckCoach } from './useStuckCoach';

/**
 * Coach look A: while the stuck coach is up and has a word that is really on
 * this board, return that word's cells so the board can light and number them
 * and the hand can trace them. Undefined otherwise (the card shows alone).
 */
export function useStuckCoachBoardPath(
  coach: Pick<StuckCoach, 'visible' | 'exampleWord'>,
  grid: LetterGrid | null | undefined,
  language: string | null | undefined,
): Array<{ row: number; col: number }> | undefined {
  const { visible, exampleWord } = coach;
  return useMemo(() => {
    if (!visible || !exampleWord || !grid?.length) return undefined;
    try {
      const path = findWordPath(exampleWord, grid, (language || 'en') as Language);
      if (!path || path.length < 2) return undefined;
      return path.map(({ row, col }) => ({ row, col }));
    } catch {
      return undefined;
    }
  }, [visible, exampleWord, grid, language]);
}
