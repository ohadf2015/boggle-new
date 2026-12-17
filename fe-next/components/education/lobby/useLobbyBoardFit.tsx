'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { estimateBoardFit, shouldWarnBoardFit } from '@/lib/education/boardFit';
import { resolveClassroomGameLanguage } from '@/shared/utils/classroomGameLanguage';
import { LobbyBoardFitNote } from './LobbyBoardFitNote';

type BoardSize = 'small' | 'medium' | 'large';
type T = (key: string, params?: Record<string, string | number>) => string;

/** Board games that plant the lesson words on the letter grid. */
const BOARD_MODES = new Set(['classic', 'blast', 'word-hunt']);

export interface UseLobbyBoardFitInput {
  gameMode: string;
  words: string[];
  lessonLanguage?: string;
  classroomLanguage?: string;
  boardSize: BoardSize;
  setBoardSize: (size: BoardSize) => void;
  /** Null when the list has no meanings to quiz. */
  onQuiz: (() => void) | null;
  t: T;
}

/** The long-words note for the picked board game, or null when the list fits or the teacher kept the game. */
export function useLobbyBoardFit({ gameMode, words, lessonLanguage, classroomLanguage, boardSize, setBoardSize, onQuiz, t }: UseLobbyBoardFitInput): ReactNode {
  const [keptFor, setKeptFor] = useState<string | null>(null);
  const isBoard = BOARD_MODES.has(gameMode);
  const wordsKey = words.join('\u0001');
  const fit = useMemo(() => {
    if (!isBoard) return null;
    const language = resolveClassroomGameLanguage({ lessonLanguage, classroomLanguage, vocabularyWords: words });
    return estimateBoardFit(words, language, boardSize);
    // `wordsKey` stands in for `words`, whose array identity changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBoard, wordsKey, lessonLanguage, classroomLanguage, boardSize]);

  const key = `${wordsKey}|${gameMode}|${boardSize}`;
  if (!fit || !shouldWarnBoardFit(fit) || keptFor === key) return null;
  return (
    <LobbyBoardFitNote
      fit={fit}
      onQuiz={onQuiz}
      onBigBoard={boardSize === 'large' ? null : () => setBoardSize('large')}
      onKeep={() => setKeptFor(key)}
      t={t}
    />
  );
}
