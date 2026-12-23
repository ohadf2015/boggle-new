'use client';

import { memo, useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useKeyboardWordInput } from '@/hooks/useKeyboardWordInput';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { validateWordLocally, couldBeOnBoard } from '@/utils/clientWordValidator';
import { reportUnresolvedGameLanguage } from '@/utils/languageTelemetry';
import { useWordHuntMultiplayerBridge } from './hooks/useWordHuntMultiplayerBridge';
import { WordHuntGameLayout } from './WordHuntGameLayout';
import { WordHuntDangerToast } from './WordHuntDangerToast';
import { LowHPOverlay } from './LowHPOverlay';
import { WordHuntCategoryHint } from './WordHuntCategoryHint';
import { WordHuntFirstTimeNudges } from './WordHuntFirstTimeNudges';
import { WordHuntQuickRules } from './WordHuntQuickRules';
import { useWordHuntDangerAlerts } from '@/hooks/useWordHuntDangerAlerts';
import { useStuckCoach } from '@/hooks/useStuckCoach';
import { VETERAN_GAMES } from '@/lib/ftue/mpStuckCoach';
import { StuckCoachOverlay } from '@/components/game/ftue/StuckCoachOverlay';
import { useStuckCoachBoardPath } from '@/hooks/useStuckCoachBoardPath';
import { trackMpFtue } from '@/utils/posthogEngagement';
import type { DeathRecapStats, DeathCause } from './WordHuntDeathRecap';
import type { Socket } from 'socket.io-client';
import type { LetterGrid, Language } from '@/types';
import type { WordFeedback } from '@/components/game/WordFormingArea';
import { verdictMessage, wordVerdict } from '@/lib/wordVerdict/wordVerdict';

const QUICK_RULES_STORAGE_KEY = 'lexiclash_wh_rules_seen';

export interface LeaderboardEntry {
  username: string;
  score: number;
  wordCount?: number;
}

export interface WordHuntGameProps {
  grid: LetterGrid;
  gameLanguage: Language | null;
  leaderboard: LeaderboardEntry[];
  username: string;
  score: number;
  onQuit: () => void;
  onWordSubmit: (word: string) => void;
  onWordHuntGuess: (guess: string) => void;
  gameActive: boolean;
  minWordLength: number;
  socket: Socket | null;
  foundWords: Array<{ word: string; isValid?: boolean | null; score?: number; duplicate?: boolean }>;
  /** True when mounted as the MP desktop shell's center slot — collapses the
   *  internal sidebar layout so the board fills the slot (shell supplies the roster). */
  isDesktopCanvas?: boolean;
  /** Live MP round frame owns HUD/roster/rule: render the compact strip + board only. */
  mpChrome?: boolean;
  /** Lifetime games; undefined for guests and until the profile loads. */
  totalGamesPlayed?: number;
  /** False where scores are compared (class, tournament): nobody is handed a word as the round opens. */
  teachFirstWord?: boolean;
}

export const WordHuntGame = memo<WordHuntGameProps>(({
  grid,
  gameLanguage,
  leaderboard,
  username,
  score,
  onQuit,
  onWordSubmit,
  onWordHuntGuess,
  gameActive,
  minWordLength,
  socket,
  foundWords,
  isDesktopCanvas = false,
  mpChrome = false,
  totalGamesPlayed,
  teachFirstWord = true,
}) => {
  const { t, dir } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { playWordAcceptedSound, playWordRejectedSound, setGameActive } = useSoundEffects();

  // Enable sound gate on mount
  useEffect(() => {
    setGameActive(true);
    return () => setGameActive(false);
  }, [setGameActive]);

  // Bridge: convert Zustand MP state → SP-compatible props
  const bridge = useWordHuntMultiplayerBridge();

  // Self-heal missing target metadata. If startGame was lost (clue tiles invisible),
  // poll server via requestGameState. Recovery startGame carries wordHuntTargetLength;
  // client guards apply it on same-session retry now. Cap at 3 attempts.
  const recoveryAttemptsRef = useRef(0);
  useEffect(() => {
    if (!gameActive || !socket || bridge.targetLength > 0) return;
    if (recoveryAttemptsRef.current >= 3) return;
    const t = setTimeout(() => {
      recoveryAttemptsRef.current += 1;
      socket.emit('requestGameState');
    }, 1500);
    return () => clearTimeout(t);
  }, [gameActive, socket, bridge.targetLength]);

  // Danger alert toasts (own low-life encouragement + opponent danger / eliminated / last standing)
  const { toasts: dangerToasts, dismissToast } = useWordHuntDangerAlerts(username);

  // Quick rules overlay (first time only)
  const [showQuickRules, setShowQuickRules] = useState(() => {
    try { return !localStorage.getItem(QUICK_RULES_STORAGE_KEY); } catch { return true; }
  });
  const handleDismissRules = useCallback(() => {
    setShowQuickRules(false);
    try { localStorage.setItem(QUICK_RULES_STORAGE_KEY, '1'); } catch { /* SSR */ }
  }, []);
  const handleShowHelp = useCallback(() => {
    setShowQuickRules(true);
  }, []);

  // Track survival duration for death recap
  const [survivalSeconds, setSurvivalSeconds] = useState(0);
  const gameStartTimeRef = useRef(0);
  useEffect(() => { gameStartTimeRef.current = Date.now(); }, []);

  // Local swipe/word state
  const [formedWord, setFormedWord] = useState('');
  const [letterCount, setLetterCount] = useState(0);
  const [wordFeedback, setWordFeedback] = useState<WordFeedback | null>(null);
  const feedbackIdRef = useRef(0);

  // Keyboard input support
  const keyboard = useKeyboardWordInput({
    grid,
    language: gameLanguage || 'en',
    gameLanguage,
    enabled: gameActive && !bridge.isGameOver,
    onWordSubmit: handleWordSubmit,
    minWordLength,
    disablePathHighlighting: true,
  });

  // Gated on socket presence: solo Survival has its own coach owner.
  const validWordsFound = foundWords.filter(w => w.isValid !== false && !w.duplicate).length;
  // The count covers every mode, so it only holds back the opening card: anyone stuck here still gets help.
  const countLoading = isAuthenticated && totalGamesPlayed === undefined;
  const stuckCoach = useStuckCoach({
    mode: 'wordHunt',
    active: !!socket && gameActive && !bridge.isGameOver,
    wordsFound: validWordsFound,
    teachAtStart: teachFirstWord && !countLoading && (totalGamesPlayed ?? 0) <= VETERAN_GAMES,
    hiddenLength: bridge.targetLength,
    grid,
    language: gameLanguage || 'en',
    onShown: () => trackMpFtue({ event: 'shown', mode: 'word_hunt' }),
    onDismissed: () => trackMpFtue({ event: 'dismissed', mode: 'word_hunt', reason: 'manual' }),
  });

  const stuckCoachPath = useStuckCoachBoardPath(stuckCoach, grid, gameLanguage);

  // Handle word change from grid swiping
  // Keyed on the stable callback, not the per-render `ftue` object: a fresh
  // onWordChange re-rendered the board on every leaderboard/score update.
  const markFtueActivity = stuckCoach.markActivity;
  const handleWordChange = useCallback((word: string, count: number) => {
    if (count > 0) markFtueActivity();
    setFormedWord(word);
    setLetterCount(count);
  }, [markFtueActivity]);

  // Handle word submission — validate locally, emit to server, dual submission
  function handleWordSubmit(word: string) {
    // Tripwire: live submission with no resolved language → `|| 'en'` fallback
    // would reject valid accented words. Report a recurrence (see PlayerView fix).
    if (!gameLanguage) {
      reportUnresolvedGameLanguage({
        where: 'wordhunt-submit',
        hasBoard: Array.isArray(grid) && grid.length > 0,
      });
    }

    const lang = gameLanguage || 'en';

    // Client-side validation
    const validation = validateWordLocally(word, lang, minWordLength, foundWords);
    if (!validation.isValid) {
      feedbackIdRef.current += 1;
      setWordFeedback({
        id: String(feedbackIdRef.current),
        type: validation.reason === 'already-found' ? 'duplicate' : 'rejected',
        word,
        message: verdictMessage(t, wordVerdict(validation.reason ?? 'not-a-word', validation.errorParams)),
        timestamp: Date.now(),
      });
      playWordRejectedSound();
      setFormedWord('');
      setLetterCount(0);
      return;
    }

    // Board check
    if (!couldBeOnBoard(word, grid, lang)) {
      feedbackIdRef.current += 1;
      setWordFeedback({
        id: String(feedbackIdRef.current),
        type: 'rejected',
        word,
        message: verdictMessage(t, wordVerdict('not-on-board')),
        timestamp: Date.now(),
      });
      playWordRejectedSound();
      setFormedWord('');
      setLetterCount(0);
      return;
    }

    // Emit to server for scoring + validation
    if (socket && gameActive) {
      socket.emit('submitWord', {
        word: word.toLowerCase(),
        comboLevel: 0,
        fireRoundActive: false,
        comboType: null,
      });
    }

    // Add to local found words
    onWordSubmit(word);

    // Submit all words as target guesses (server handles different-length words
    // as discovery feedback without life penalty, mirroring SP behavior)
    if (!bridge.targetFound) {
      onWordHuntGuess(word);
    }

    // Show accepted feedback in word forming area for all submitted words.
    // For target guesses, detailed green/yellow/gray feedback also appears
    // in the clue boxes via the bridge's FeedbackOverlay.
    feedbackIdRef.current += 1;
    setWordFeedback({
      id: String(feedbackIdRef.current),
      type: 'accepted',
      word,
      timestamp: Date.now(),
    });
    playWordAcceptedSound();

    // Clear formed word
    setFormedWord('');
    setLetterCount(0);
  }

  // Use ref to avoid recreating callback on every state change
  const handleWordSubmitRef = useRef(handleWordSubmit);
  handleWordSubmitRef.current = handleWordSubmit;

  const handleWordSubmitCb = useCallback((word: string) => {
    handleWordSubmitRef.current(word);
  }, []);

  // Capture survival time when game ends
  useEffect(() => {
    if (bridge.isGameOver && survivalSeconds === 0 && gameStartTimeRef.current > 0) {
      setSurvivalSeconds(Math.round((Date.now() - gameStartTimeRef.current) / 1000));
    }
  }, [bridge.isGameOver, survivalSeconds]);

  // Count wrong guesses from attempts (same-length guesses that weren't the target)
  const wrongGuessCount = useMemo(() => {
    return bridge.attempts.filter(
      (a) => a.word.length === bridge.targetLength && a.feedback.some((f) => f.feedback !== 'green')
    ).length;
  }, [bridge.attempts, bridge.targetLength]);

  // Determine death cause: was the last thing that happened a wrong guess?
  const lastAttemptWasWrong = useMemo(() => {
    if (bridge.attempts.length === 0) return false;
    const last = bridge.attempts[bridge.attempts.length - 1];
    return last.word.length === bridge.targetLength && last.feedback.some((f) => f.feedback !== 'green');
  }, [bridge.attempts, bridge.targetLength]);

  // Build death recap stats when eliminated
  const deathRecapStats = useMemo<DeathRecapStats | null>(() => {
    if (!bridge.isGameOver || bridge.targetFound) return null;
    const validWords = foundWords.filter((w) => w.isValid !== false && !w.duplicate).length;
    const avgLen = validWords > 0
      ? foundWords.filter((w) => w.isValid !== false && !w.duplicate)
          .reduce((sum, w) => sum + w.word.length, 0) / validWords
      : 0;
    const cause: DeathCause = (lastAttemptWasWrong && bridge.lifePoints <= 0) ? 'wrongGuess' : 'lifeDrain';

    return {
      cause,
      wordsFound: validWords,
      wrongGuesses: wrongGuessCount,
      survivalSeconds: survivalSeconds,
      totalPlayers: leaderboard.length,
      eliminationOrder: bridge.eliminatedPlayers.indexOf(username) + 1 || bridge.eliminatedPlayers.length,
      avgWordLength: Math.round(avgLen * 10) / 10,
    };
  }, [bridge.isGameOver, bridge.targetFound, bridge.lifePoints, bridge.eliminatedPlayers,
      foundWords, wrongGuessCount, lastAttemptWasWrong, leaderboard.length, username, survivalSeconds]);

  return (
    <>
    {/* mpChrome: the round frame's countdown carries the rule and its callout lane
        owns feedback, so neither the first-time rules card (fixed over the HUD)
        nor the first-time nudges (fixed over the board) float in the round. */}
    {showQuickRules && !mpChrome && <WordHuntQuickRules onDismiss={handleDismissRules} t={t} />}
    <LowHPOverlay hp={bridge.lifePoints} />
    <WordHuntCategoryHint targetLength={bridge.targetLength} targetCategory={bridge.targetCategory} />
    <WordHuntDangerToast toasts={dangerToasts} onDismiss={dismissToast} placement={mpChrome ? 'panel' : 'viewport'} />
    <WordHuntGameLayout
      // Header (no timer)
      score={score}
      onQuit={onQuit}
      onShowHelp={handleShowHelp}
      isDesktopCanvas={isDesktopCanvas}
      mpChrome={mpChrome}

      // Clue boxes (from bridge)
      targetLength={bridge.targetLength}
      currentHint={bridge.currentHint}
      attempts={bridge.attempts}
      accumulatedClues={bridge.accumulatedClues}
      presentLetters={bridge.presentLetters}
      latestAttemptFeedback={bridge.latestAttemptFeedback}
      showFeedbackOverlay={bridge.showFeedbackOverlay}

      // Life bar (from bridge)
      lifePoints={bridge.lifePoints}
      isGameOver={bridge.isGameOver}
      targetFound={bridge.targetFound}
      targetFoundBy={bridge.targetFoundBy}
      isLifeGaining={false}
      lifeGainAmount={null}
      isClueGaining={bridge.isClueGaining}

      // Grid
      grid={grid}
      onWordSubmit={handleWordSubmitCb}
      onWordChange={handleWordChange}
      highlightedPath={keyboard.highlightedCells}
      coachPath={stuckCoachPath}

      // Word forming
      formedWord={keyboard.isTypingMode ? keyboard.typedWord : formedWord}
      letterCount={keyboard.isTypingMode ? keyboard.typedWord.length : letterCount}
      wordFeedback={wordFeedback}
      matchesTargetLength={
        !bridge.targetFound &&
        !bridge.showFeedbackOverlay &&
        bridge.targetLength > 0 &&
        (keyboard.isTypingMode ? keyboard.typedWord.length : letterCount) === bridge.targetLength
      }

      // Leaderboard (from bridge + props)
      playerLives={bridge.playerLives}
      eliminatedPlayers={bridge.eliminatedPlayers}
      leaderboard={leaderboard}
      currentUsername={username}
      wrongGuessShake={bridge.wrongGuessShake}

      // Death recap
      deathRecapStats={deathRecapStats}

      // Common
      t={t}
      gameDir={dir}
    />
    <StuckCoachOverlay coach={stuckCoach} boardLetters={stuckCoachPath?.length} />
    {!mpChrome && (
      <WordHuntFirstTimeNudges
        lifePoints={bridge.lifePoints}
        discoveryClueCount={bridge.accumulatedClues.size}
        wrongGuessCount={wrongGuessCount}
        t={t}
      />
    )}
    </>
  );
});

WordHuntGame.displayName = 'WordHuntGame';
