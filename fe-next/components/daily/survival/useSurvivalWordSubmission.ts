'use client';

import { useCallback, useRef, useEffect } from 'react';
import type { LetterGrid, Language } from '@/types';
import { getLetterFeedback, isTargetWordFound, type LetterFeedback } from '@/utils/wordHuntFeedback';
import { calculateLifeReward, calculateTokenReward } from '@/utils/aiHintGenerator';
import type { FeedbackType, WordDiscovery, TargetAttempt } from './types';
import type { SurvivalAction } from './survivalGameReducer';
import {
  MAX_ATTEMPTS,
  INVALID_WORD_PENALTY,
  NOT_IN_DICTIONARY_PENALTY,
  FEEDBACK_OVERLAY_DURATION,
  WORD_CHECK_TIMEOUT_MS,
  getLifeBonusForWord,
} from './constants';
import { isWordOnBoard, normalizeWord } from '@/utils/clientWordValidator';
import { MIN_DISCOVERY_WORD_LENGTH, MAX_DISCOVERY_WORD_LENGTH } from '@/shared/constants/gameConstants';
import { formatRewardMessage } from '@/utils/formatRewardMessage';
import { comboBonus, isLuckyWord, LUCKY_LIFE_BONUS, nextCombo, type ComboState } from './hunt/huntReward';
import { recordNotOnBoard, recordNotInDictionary } from '@/utils/invalidWordTracker';
import { useWordVerdict } from '@/lib/wordVerdict/useWordVerdict';
import { useAnnouncer } from '@/components/GameAnnouncer';
import type { useSafeTimeout } from '@/hooks/useSafeTimeout';
import { resolveWordVerdict, type WordVerdict } from '@/lib/dictionary/checkWordRemote';

type SafeTimeout = ReturnType<typeof useSafeTimeout>;

export interface UseSurvivalWordSubmissionProps {
  grid: LetterGrid;
  language: Language;
  targetWord: string;
  t: (key: string, fallbackOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>) => string;
  // State reads
  isGameOver: boolean;
  attempts: TargetAttempt[];
  discoveredWords: WordDiscovery[];
  lifePoints: number;
  // Dispatch
  dispatch: React.Dispatch<SurvivalAction>;
  // Callbacks
  showToast: (type: FeedbackType, message: string, word?: string) => void;
  playWordAcceptedSound: (() => void) | undefined;
  playWordRejectedSound: (() => void) | undefined;
  clueActions: {
    updateCluesFromFeedback: (feedback: LetterFeedback[], attempts: TargetAttempt[]) => void;
    updateCluesFromDiscovery: (word: string) => number;
    triggerClueGainAnimation: (count: number) => void;
  };
  // Timers
  feedbackTimeout: SafeTimeout;
  lifeAnimationTimeout: SafeTimeout;
  // Ref for game over callback
  handleGameOverRef: React.MutableRefObject<((won: boolean, finalAttempts?: TargetAttempt[]) => void) | null>;
  /** First games: a non-word or off-board swipe is named but costs no life. */
  forgiveMisses?: boolean;
}

type DiscoveryOutcome = 'accepted' | 'invalid' | 'unavailable' | 'rejected';

export interface SurvivalWordSubmissionActions {
  handleWordSubmit: (word: string) => void;
  handleWordChange: (word: string, count: number) => void;
  handleTooShort: (word: string) => void;
  validateWordInDictionary: (word: string) => Promise<WordVerdict>;
}

export function useSurvivalWordSubmission({
  grid,
  language,
  targetWord,
  t,
  isGameOver,
  attempts,
  discoveredWords,
  lifePoints,
  dispatch,
  showToast,
  playWordAcceptedSound,
  playWordRejectedSound,
  clueActions,
  feedbackTimeout,
  lifeAnimationTimeout,
  handleGameOverRef,
  forgiveMisses = false,
}: UseSurvivalWordSubmissionProps): SurvivalWordSubmissionActions {
  // Callback refs for circular dependencies
  const handleTargetAttemptRef = useRef<((word: string, target: string, missAlreadyNamed?: boolean) => void) | null>(null);
  const handleWordDiscoveryRef = useRef<((word: string) => Promise<DiscoveryOutcome>) | null>(null);
  const handleDiscoveryFeedbackRef = useRef<((word: string, target: string) => void) | null>(null);

  // Latest state for async continuations and same-tick double submits; props lag a render behind.
  const comboRef = useRef<ComboState | null>(null);
  const attemptsRef = useRef(attempts);
  const discoveredRef = useRef(discoveredWords);
  const isGameOverRef = useRef(isGameOver);
  attemptsRef.current = attempts;
  discoveredRef.current = discoveredWords;
  isGameOverRef.current = isGameOver;
  const inFlightRef = useRef<Set<string>>(new Set());

  // A miss costs life, except in a player's first games, where it is only named.
  const chargeMiss = useCallback((penalty: number) => {
    if (!forgiveMisses) dispatch({ type: 'ADJUST_LIFE', payload: { delta: -penalty } });
  }, [forgiveMisses, dispatch]);
  const verdicts = useWordVerdict({ t, playRejectedSound: playWordRejectedSound, resetKey: grid });
  const { announceWordResult } = useAnnouncer();
  const missCost = useCallback((penalty: number) => (forgiveMisses ? 0 : penalty), [forgiveMisses]);

  const validateWordInDictionary = useCallback(async (word: string): Promise<WordVerdict> => {
    if (word.toLowerCase() === targetWord.toLowerCase()) return 'valid';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), WORD_CHECK_TIMEOUT_MS);
    try {
      return await resolveWordVerdict(word.toLowerCase(), language, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }, [language, targetWord]);

  // Handle word change from grid
  const handleWordChange = useCallback((word: string, count: number) => {
    dispatch({ type: 'SET_FORMED_WORD', payload: { word, count } });
  }, [dispatch]);

  // Handle target attempt
  const handleTargetAttempt = useCallback((word: string, target: string, missAlreadyNamed = false) => {
    const normalizedWord = normalizeWord(word, language);
    if (attemptsRef.current.some(a => normalizeWord(a.word, language) === normalizedWord)) {
      playWordRejectedSound?.();
      const msg = t('wordHunt.alreadyGuessed', 'Already guessed!');
      showToast('duplicate', msg, word);
      announceWordResult(word, false, undefined, msg);
      return;
    }

    const feedback = getLetterFeedback(word, target, language);

    const newAttempt: TargetAttempt = {
      word,
      feedback,
      timestamp: Date.now(),
    };

    dispatch({ type: 'ADD_ATTEMPT', payload: { attempt: newAttempt } });
    playWordAcceptedSound?.();

    const newAttempts = [...attemptsRef.current, newAttempt];
    attemptsRef.current = newAttempts;
    clueActions.updateCluesFromFeedback(feedback, newAttempts);

    feedbackTimeout.clear();
    dispatch({ type: 'SET_FEEDBACK_OVERLAY', payload: { show: true, feedback } });

    feedbackTimeout.set(() => {
      dispatch({ type: 'SET_FEEDBACK_OVERLAY', payload: { show: false } });
    }, FEEDBACK_OVERLAY_DURATION);

    const won = isTargetWordFound(feedback);
    if (won) {
      feedbackTimeout.clear();
      showToast('target-found', t('wordHunt.mp.youFoundIt', 'You Found It!'), word);
      handleGameOverRef.current?.(true, newAttempts);
      return;
    }

    dispatch({ type: 'ADJUST_LIFE', payload: { delta: -INVALID_WORD_PENALTY } });
    if (!missAlreadyNamed) showToast('target-attempt', t('tutorial.wordHunt.lesson.guessWrong'), word);

    const targetAttemptCount = newAttempts.filter(a => !a.isDiscovery).length;
    if (targetAttemptCount >= MAX_ATTEMPTS) {
      feedbackTimeout.clear();
      handleGameOverRef.current?.(false, newAttempts);
    }
  }, [playWordAcceptedSound, playWordRejectedSound, t, showToast, clueActions, language, feedbackTimeout, dispatch, handleGameOverRef, announceWordResult]);

  // Handle discovery feedback (for different-length words)
  const handleDiscoveryFeedback = useCallback((word: string, target: string) => {
    if (word.length < MIN_DISCOVERY_WORD_LENGTH) return;
    if (word.length > MAX_DISCOVERY_WORD_LENGTH) return;

    const feedback = getLetterFeedback(word, target, language);

    const hasRelevantFeedback = feedback.some(fb => fb.feedback !== 'gray');
    if (!hasRelevantFeedback) return;

    const newAttempt: TargetAttempt = {
      word,
      feedback,
      timestamp: Date.now(),
      isDiscovery: true,
    };

    dispatch({ type: 'ADD_ATTEMPT', payload: { attempt: newAttempt } });

    const newAttempts = [...attemptsRef.current, newAttempt];
    attemptsRef.current = newAttempts;
    clueActions.updateCluesFromFeedback(feedback, newAttempts);

    feedbackTimeout.clear();
    dispatch({ type: 'SET_FEEDBACK_OVERLAY', payload: { show: true, feedback } });

    feedbackTimeout.set(() => {
      dispatch({ type: 'SET_FEEDBACK_OVERLAY', payload: { show: false } });
    }, FEEDBACK_OVERLAY_DURATION);
  }, [clueActions, language, feedbackTimeout, dispatch]);

  // Handle word discovery
  const handleWordDiscovery = useCallback(async (word: string): Promise<DiscoveryOutcome> => {
    if (word.length < MIN_DISCOVERY_WORD_LENGTH) {
      showToast('too-short', verdicts.reject(word, 'too-short', { min: MIN_DISCOVERY_WORD_LENGTH }).message, word);
      return 'rejected';
    }

    if (word.length > MAX_DISCOVERY_WORD_LENGTH) {
      showToast('too-long', verdicts.reject(word, 'too-long', { max: MAX_DISCOVERY_WORD_LENGTH }).message, word);
      return 'rejected';
    }

    if (discoveredRef.current.some(w => w.word === word)) {
      showToast('duplicate', verdicts.reject(word, 'already-found').message, word);
      return 'rejected';
    }

    if (!isWordOnBoard(word, grid, language)) {
      chargeMiss(INVALID_WORD_PENALTY);
      showToast('not-on-board', verdicts.reject(word, 'not-on-board', { penalty: missCost(INVALID_WORD_PENALTY) }).message, word);
      recordNotOnBoard(word, language, 'daily_word_hunt');
      return 'rejected';
    }

    if (inFlightRef.current.has(word)) return 'rejected';
    inFlightRef.current.add(word);
    let verdict: WordVerdict;
    try {
      verdict = await validateWordInDictionary(word);
    } finally {
      inFlightRef.current.delete(word);
    }
    if (isGameOverRef.current) return 'rejected';
    if (verdict === 'unknown') {
      showToast('unavailable', verdicts.reject(word, 'cant-check').message, word);
      return 'unavailable';
    }
    if (verdict === 'invalid') {
      chargeMiss(NOT_IN_DICTIONARY_PENALTY);
      showToast('not-in-dictionary', verdicts.reject(word, 'not-a-word', { penalty: missCost(NOT_IN_DICTIONARY_PENALTY) }).message, word);
      recordNotInDictionary(word, language, 'daily_word_hunt');
      return 'invalid';
    }
    if (discoveredRef.current.some(w => w.word === word)) return 'rejected';

    const baseLifeGained = calculateLifeReward(word.length);
    const longWordBonus = getLifeBonusForWord(word.length);
    const now = Date.now();
    const combo = nextCombo(comboRef.current, now);
    comboRef.current = combo;
    const lucky = isLuckyWord(targetWord, word);
    const lifeGained = baseLifeGained + longWordBonus + comboBonus(combo.count) + (lucky ? LUCKY_LIFE_BONUS : 0);
    const tokensGained = calculateTokenReward(word.length);

    const discovery: WordDiscovery = {
      word,
      lifeGained,
      tokensGained,
      timestamp: now,
      combo: combo.count,
      lucky,
    };

    discoveredRef.current = [...discoveredRef.current, discovery];
    dispatch({ type: 'DISCOVER_WORD', payload: { discovery } });
    playWordAcceptedSound?.();

    const cluesRevealed = clueActions.updateCluesFromDiscovery(word);

    dispatch({ type: 'SET_LIFE_GAIN_ANIMATION', payload: { amount: lifeGained, isGaining: true } });
    lifeAnimationTimeout.set(() => dispatch({ type: 'STOP_LIFE_ANIMATION' }), 600);

    if (cluesRevealed > 0) {
      clueActions.triggerClueGainAnimation(cluesRevealed);
    }

    const rewardMessage = formatRewardMessage({ lifeGained, tokensGained }, t);
    const bonusMessage = longWordBonus > 0
      ? `${rewardMessage} ${t('wordHunt.survival.longWordBonus', { bonus: longWordBonus })}`
      : rewardMessage;
    verdicts.clearRepeat();
    showToast('valid-word', bonusMessage, word);
    return 'accepted';
  }, [grid, language, targetWord, playWordAcceptedSound, showToast, t, validateWordInDictionary, clueActions, lifeAnimationTimeout, dispatch, chargeMiss, verdicts, missCost]);

  // Handle word submission (main entry point)
  const handleWordSubmit = useCallback((word: string) => {
    if (isGameOver) return;

    const displayWord = word.toUpperCase();
    const normalizedWord = normalizeWord(displayWord, language);
    const normalizedTarget = normalizeWord(targetWord.toUpperCase(), language);

    if (normalizedWord === normalizedTarget) {
      handleTargetAttemptRef.current?.(displayWord, targetWord.toUpperCase());
    } else if (normalizedWord.length === normalizedTarget.length) {
      if (attemptsRef.current.some(a => normalizeWord(a.word, language) === normalizedWord)) {
        const msg = t('wordHunt.alreadyGuessed', 'Already guessed!');
        showToast('duplicate', msg, displayWord);
        announceWordResult(displayWord, false, undefined, msg);
        return;
      }

      if (isWordOnBoard(displayWord, grid, language)) {
        const discoverable = displayWord.length >= MIN_DISCOVERY_WORD_LENGTH && displayWord.length <= MAX_DISCOVERY_WORD_LENGTH;
        if (!discoverable) {
          handleTargetAttemptRef.current?.(displayWord, targetWord.toUpperCase());
          return;
        }
        // The guess is charged only once the dictionary has answered.
        void handleWordDiscoveryRef.current?.(displayWord).then((outcome) => {
          if (outcome === 'accepted' || outcome === 'invalid') {
            handleTargetAttemptRef.current?.(displayWord, targetWord.toUpperCase(), outcome === 'invalid');
          }
        });
      } else {
        chargeMiss(INVALID_WORD_PENALTY);
        showToast('not-on-board', verdicts.reject(displayWord, 'not-on-board', { penalty: missCost(INVALID_WORD_PENALTY) }).message, displayWord);
        recordNotOnBoard(displayWord, language, 'daily_word_hunt');
      }
    } else {
      void handleWordDiscoveryRef.current?.(displayWord).then((outcome) => {
        if (outcome === 'accepted') handleDiscoveryFeedbackRef.current?.(displayWord, targetWord.toUpperCase());
      });
    }
  }, [isGameOver, targetWord, grid, language, showToast, t, chargeMiss, verdicts, announceWordResult, missCost]);

  const handleTooShort = useCallback((word: string) => {
    if (isGameOverRef.current) return;
    showToast('too-short', verdicts.reject(word, 'too-short', { min: MIN_DISCOVERY_WORD_LENGTH }).message, word.toUpperCase());
  }, [verdicts, showToast]);

  // Keep callback refs in sync
  useEffect(() => {
    handleTargetAttemptRef.current = handleTargetAttempt;
  }, [handleTargetAttempt]);

  useEffect(() => {
    handleWordDiscoveryRef.current = handleWordDiscovery;
  }, [handleWordDiscovery]);

  useEffect(() => {
    handleDiscoveryFeedbackRef.current = handleDiscoveryFeedback;
  }, [handleDiscoveryFeedback]);

  return {
    handleWordSubmit,
    handleWordChange,
    handleTooShort,
    validateWordInDictionary,
  };
}
