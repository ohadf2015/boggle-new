'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { getLetterFeedback, type LetterFeedback } from '@/utils/wordHuntFeedback';
import type { Language } from '@/types';
import { deriveClueBoard, newClueInfo, type ClueAttempt } from './clueBoard';
import type { AccumulatedClue } from './types';
import { fireConfetti } from '@/utils/confettiUtils';
import { hapticClueRevealed } from '@/utils/haptics';

export interface UseSurvivalCluesProps {
  targetWord: string;
  clueContainerRef: React.RefObject<HTMLDivElement | null>;
  language?: Language;
}

export interface ClueState {
  accumulatedClues: Map<number, AccumulatedClue>;
  knownLetters: Set<string>;
  isClueGaining: boolean;
  /** True when all positions of the target word have green clues (player knows the word) */
  allPositionsRevealed: boolean;
}

export interface ClueActions {
  updateCluesFromFeedback: (feedback: LetterFeedback[], allAttempts: { feedback: LetterFeedback[] }[]) => void;
  updateCluesFromDiscovery: (word: string) => number;
  updateKnownLettersFromDiscovery: (word: string) => void;
  triggerClueGainAnimation: (cluesRevealed: number) => void;
  handleCoinRevealedLetter: (position: number) => void;
}

interface ClueInputs {
  feedbackAttempts: ClueAttempt[];
  discoveries: ClueAttempt[];
  revealed: number[];
}

const EMPTY: ClueInputs = { feedbackAttempts: [], discoveries: [], revealed: [] };

/**
 * Every source of knowledge is kept as a fact and the clues are re-derived from all of them
 * (`deriveClueBoard`), so no update path can leave a stale or doubled letter behind.
 */
export function useSurvivalClues({
  targetWord,
  clueContainerRef,
  language,
}: UseSurvivalCluesProps): [ClueState, ClueActions] {
  const [inputs, setInputs] = useState<ClueInputs>(EMPTY);
  const latest = useRef<ClueInputs>(EMPTY);
  const [isClueGaining, setIsClueGaining] = useState(false);
  const glowTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(glowTimer.current), []);

  const normalizedTarget = targetWord.toUpperCase();
  const derive = useCallback((i: ClueInputs) => deriveClueBoard({
    target: normalizedTarget,
    language,
    attempts: [...i.discoveries, ...i.feedbackAttempts],
    revealed: i.revealed,
  }), [normalizedTarget, language]);

  const commit = useCallback((next: ClueInputs) => {
    latest.current = next;
    setInputs(next);
  }, []);

  const board = useMemo(() => derive(inputs), [derive, inputs]);
  const accumulatedClues = useMemo(() => {
    const greens = new Map<number, AccumulatedClue>();
    board.slots.forEach((slot, i) => { if (slot?.kind === 'green') greens.set(i, { letter: slot.letter, type: 'green' }); });
    return greens;
  }, [board]);
  const knownLetters = useMemo(() => new Set(board.wrongSpot.map((w) => w.letter)), [board]);

  const updateCluesFromFeedback = useCallback((
    _feedback: LetterFeedback[],
    allAttempts: { feedback: LetterFeedback[] }[],
  ) => {
    commit({ ...latest.current, feedbackAttempts: allAttempts.map((a) => ({ word: (a as { word?: string }).word ?? '', feedback: a.feedback, isDiscovery: (a as { isDiscovery?: boolean }).isDiscovery })) });
  }, [commit]);

  const addDiscovery = useCallback((word: string): number => {
    if (word.length < 2) return 0;
    const attempt = { word, feedback: getLetterFeedback(word, normalizedTarget, language), isDiscovery: true };
    const before = latest.current;
    const next = { ...before, discoveries: [...before.discoveries, attempt] };
    commit(next);
    return newClueInfo(derive(before), derive(next)).greens.length;
  }, [commit, derive, normalizedTarget, language]);

  const updateCluesFromDiscovery = addDiscovery;
  const updateKnownLettersFromDiscovery = useCallback((word: string) => { addDiscovery(word); }, [addDiscovery]);

  const handleCoinRevealedLetter = useCallback((position: number) => {
    if (position < 0 || position >= normalizedTarget.length) return;
    commit({ ...latest.current, revealed: [...latest.current.revealed, position] });
  }, [commit, normalizedTarget]);

  /**
   * Trigger the clue gain animation with confetti
   */
  const triggerClueGainAnimation = useCallback((cluesRevealed: number) => {
    if (cluesRevealed <= 0) return;

    setIsClueGaining(true);
    clearTimeout(glowTimer.current);
    glowTimer.current = setTimeout(() => setIsClueGaining(false), 800);

    hapticClueRevealed(cluesRevealed);

    if (clueContainerRef.current && typeof window !== 'undefined') {
      const rect = clueContainerRef.current.getBoundingClientRect();
      const originX = (rect.left + rect.width / 2) / window.innerWidth;
      const originY = (rect.top + rect.height / 2) / window.innerHeight;
      fireConfetti({
        particleCount: 12 + cluesRevealed * 4,
        spread: 45,
        startVelocity: 20,
        gravity: 0.8,
        ticks: 80,
        origin: { x: originX, y: originY },
        colors: ['#22c55e', '#4ade80', '#86efac', '#fde047'],
        scalar: 0.7,
      });
    }
  }, [clueContainerRef]);

  /**
   * Check if all positions of the target word have green clues.
   * When true, the player knows the complete word and game should auto-win.
   */
  const allPositionsRevealed = useMemo(() => {
    if (!normalizedTarget || normalizedTarget.length === 0) return false;

    // Check that every position has a green clue
    for (let i = 0; i < normalizedTarget.length; i++) {
      const clue = accumulatedClues.get(i);
      if (!clue || clue.type !== 'green') {
        return false;
      }
    }
    return true;
  }, [normalizedTarget, accumulatedClues]);

  const state: ClueState = {
    accumulatedClues,
    knownLetters,
    isClueGaining,
    allPositionsRevealed,
  };

  const actions: ClueActions = {
    updateCluesFromFeedback,
    updateCluesFromDiscovery,
    updateKnownLettersFromDiscovery,
    triggerClueGainAnimation,
    handleCoinRevealedLetter,
  };

  return [state, actions];
}
