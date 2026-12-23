'use client';

/**
 * All state and effects behind PlayerView (the joiner's phase router): store
 * subscriptions, reveal/countdown state, server-synced timer + watchdogs,
 * lobby/exit/combo/telemetry/music/socket wiring, and the pending-start
 * handoff (usePendingGameStart). Split out of PlayerView (FOUNDATION
 * 2026-09-26); code moved verbatim.
 */

import { useState, useEffect, useCallback, useRef, useMemo, useReducer } from 'react';
import { useSocket } from '@/utils/SocketContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { usePlayerMusic } from './usePlayerMusic';
import { useFirstTimeTracking } from './useFirstTimeTracking';
import { usePlayerExit } from './usePlayerExit';
import { usePlayerLobby } from './usePlayerLobby';
import { useAchievementQueue } from '@/components/achievements';
import { usePresence } from '@/hooks/usePresence';
import { useAwayTitle } from '@/hooks/useAwayTitle';
import { useHints } from '@/hooks/useHints';
import { useStore } from 'zustand';
import { useRoundClock } from '../roundClock';
import { useTeacherPaused } from '@/hooks/useTeacherPause';
import { addGameBreadcrumb } from '@/utils/sentry';
import logger from '@/utils/logger';
import type { TournamentStanding } from '@/types';
import type { ViewTournamentData as TournamentData } from '@/shared/types/view';

import { useFirstTimeAchievement } from '@/components/game/FirstTimeAchievement';

import usePlayerSocketEvents from './usePlayerSocketEvents';
import { usePublishGameActive } from './usePublishGameActive';
import { resetComboState } from '@/shared/utils/comboUtils';
import { useFoundWords, useBoardTheme, useTotalBoardWords, useWaitingForResults, useLetterGrid, useShufflingGrid, useLeaderboard, useGameActions, useGameMode, useGameModeConfirmed, useGameLanguage, useShowStartAnimation, useGameStore } from '@/hooks/gameState';
import { shouldActivateRound } from '../roundActivation';
import { useNavigationGuard } from '@/hooks/useNavigationGuard';
import { usePlayerRoundTelemetry } from './usePlayerRoundTelemetry';

import type { WordToVote, PlayerViewProps } from '../types';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { usePendingGameStart } from './usePendingGameStart';
import { useClearStaleWordsOnMount } from './useClearStaleWordsOnMount';

export function usePlayerPhase({
  onShowResults,
  initialPlayers = [],
  username,
  gameCode,
  pendingGameStart,
  onGameStartConsumed,
  roomLanguage,
  onUsernameChange,
  seriesRoundNumber,
  onExitToLobby,
  isClassroomMode,
  classroomGameMode,
}: PlayerViewProps) {
  const { t, dir } = useLanguage();
  const { socket } = useSocket();
  const { playComboSound } = useSoundEffects();
  const { queueAchievement } = useAchievementQueue();
  const inputRef = useRef<HTMLInputElement>(null);
  const intentionalExitRef = useRef<boolean>(false);
  // Enable presence tracking
  usePresence({ enabled: !!gameCode });
  useAwayTitle();

  // Use game state from Zustand store (selective subscriptions for performance)
  // CRITICAL: letterGrid, shufflingGrid, and leaderboard MUST come from store, not local state
  // The socket handlers in usePlayerGameEvents and usePlayerSessionEvents update the STORE,
  // so we must read from store to see real-time updates
  const foundWords = useFoundWords();
  const boardTheme = useBoardTheme();
  const totalBoardWords = useTotalBoardWords();
  const waitingForResults = useWaitingForResults();
  const letterGrid = useLetterGrid();
  const shufflingGrid = useShufflingGrid();
  const leaderboard = useLeaderboard();

  // Get setters from Zustand store (actions never trigger re-renders)
  const { setFoundWords, setLetterGrid, setShufflingGrid, setWaitingForResults } = useGameActions();

  // Game state
  const [gameActive, setGameActive] = useState<boolean>(false);
  usePublishGameActive(gameActive); // the page's banner reads the store
  // Batch showModeReveal + showStartAnimation — sequential animation states
  type RevealState = { showModeReveal: boolean; showStartAnimation: boolean };
  type RevealAction = { type: 'startReveal' } | { type: 'endReveal' } | { type: 'reset' };
  const [revealState, dispatchReveal] = useReducer(
    (state: RevealState, action: RevealAction): RevealState => {
      switch (action.type) {
        case 'startReveal': return { showModeReveal: true, showStartAnimation: false };
        case 'endReveal': return { showModeReveal: false, showStartAnimation: true };
        case 'reset': return { showModeReveal: false, showStartAnimation: false };
        default: return state;
      }
    },
    { showModeReveal: false, showStartAnimation: false }
  );
  const { showModeReveal, showStartAnimation } = revealState;
  const setShowModeReveal = (v: boolean) =>
    v ? dispatchReveal({ type: 'startReveal' }) : dispatchReveal({ type: 'reset' });
  const setShowStartAnimation = (v: boolean) =>
    v ? dispatchReveal({ type: 'endReveal' }) : dispatchReveal({ type: 'reset' });
  const [minWordLength, setMinWordLength] = useState<number>(2);
  const gameMode = useGameMode();
  // Gate game_started until the server-resolved mode is confirmed, so MP `random`
  // games don't tag start with the stale requested mode (matches game_completed).
  const gameModeConfirmed = useGameModeConfirmed();


  // Captures the messageId from the most recent startGame so we can emit
  // `countdownComplete` once the GoRipplesAnimation finishes. Server gates
  // round-timer start on this signal, so the timer doesn't tick during 3-2-1.
  const pendingMessageIdRef = useRef<string | null>(null);
  // Tracks the messageId we've already driven the mode-reveal/GoRipples
  // sequence for. Server retries `startGame` for unacked clients with the
  // SAME messageId — without this guard, each retry re-triggers
  // setShowModeReveal(true) and the player sees the countdown twice.
  const revealedMessageIdRef = useRef<string | null>(null);

  // The ticking clock lives in a render-null leaf (PlayerRoundClock) and a
  // per-round store, so a 1 Hz tick never re-renders this router or the round view.
  // Teacher live controls: a paused classroom round freezes the local tick too.
  const teacherPaused = useTeacherPaused();
  const roundClock = useRoundClock(180);
  const gameTimer = roundClock.timer;

  // Destructure stable methods so effects can depend on them individually.
  const { reset: timerReset, setTime: timerSetTime, resume: timerResume } = gameTimer;

  // Only the 0 ↔ positive edge matters up here (round activation, board view).
  const hasTimeLeft = useStore(roundClock.store, (s) => (s.remainingTime ?? 0) > 0);

  // Watchdogs run inside PlayerRoundClock (they need every tick); these are their actions.
  // Zero: server game-end events can be missed on flaky connections, leaving a frozen 0:00.
  const onClockZero = useCallback(() => {
    logger.log('[PLAYER] Timer-zero watchdog: bootstrapping waiting state + requesting results');
    setWaitingForResults(true);
    socket?.emit('requestResults');
  }, [setWaitingForResults, socket]);
  // Stall: the displayed value sticks while the server keeps ticking; ask for a fresh startGame.
  const onClockStall = useCallback((stalledAt: number | null) => {
    logger.log('[PLAYER] Timer-stall watchdog: remainingTime frozen — requesting fresh game state');
    addGameBreadcrumb('mp_timer_stall', { role: 'player', gameCode, remainingTime: stalledAt, gameMode });
    socket?.emit('requestGameState');
  }, [socket, gameCode, gameMode]);

  // Player roster is driven entirely by the initialPlayers prop (parent owns the
  // source of truth), so read it directly — no mirrored state/effect needed.
  const playersReady = initialPlayers;

  // Calculate human player count (exclude bots)
  const humanPlayerCount = playersReady.filter(p => !p.isBot && !p.disconnected).length;
  // Bot count — recorded on MP telemetry so the admin game log can report
  // human-vs-bot composition (previously never captured anywhere).
  const botPlayerCount = playersReady.filter(p => p.isBot).length;

  // Enable hints for single-player mode
  const hints = useHints({
    socket,
    playerCount: humanPlayerCount,
    gameActive,
  });

  // Lobby state (loading indicator, name change, ready-up)
  const { isGameLoading, handleNameChange, readyUsernames, isReady, toggleReady, readyInFlight } = usePlayerLobby({
    socket,
    gameActive,
    showModeReveal,
    showStartAnimation,
    username,
    onUsernameChange,
  });

  // Authoritative game language lives in the Zustand store (written by
  // usePlayerGameEvents on the startGame socket event). usePlayerLobby's old
  // local `gameLanguage` useState was never set → in-game it stayed null →
  // useWordSubmission's `|| 'en'` fallback rejected valid Spanish accented
  // words (á é í ó ú ü ñ). Read the store; roomLanguage is the lobby fallback.
  const storeGameLanguage = useGameLanguage();
  const resolvedGameLanguage = storeGameLanguage || roomLanguage || null;

  // Avatar change handler — emits socket event so other players see the update
  const handleAvatarChange = useCallback((config: CustomAvatarConfig) => {
    socket?.emit('updateAvatar', { customAvatar: config });
  }, [socket]);

  // UI state
  const [showQR, setShowQR] = useState<boolean>(false);

  // Exit handlers (confirmation, room leave, custom event listener)
  const { showExitConfirm, setShowExitConfirm, handleExitRoom, confirmExitRoom, leaving } = usePlayerExit({
    socket,
    gameCode,
    username,
    gameActive,
    setGameActive,
    intentionalExitRef,
    onExitToLobby,
  });

  // Navigation guard — intercept a phone back-gesture for the ENTIRE MP session,
  // not just active play. Since lobby auto-start was removed, players sit in the
  // pre-game waiting room until the host starts; a back-gesture there must also
  // confirm and return to the lobby instead of silently leaving. PlayerView only
  // mounts while the player is in a room, so guarding its whole lifetime is
  // correct. The confirm dialog + exit-to-lobby are wired in both sub-views.
  useNavigationGuard({
    enabled: true,
    leaving,
    message: t('playerView.exitWarning'),
    onNavigationAttempt: () => {
      // Show the exit confirmation dialog
      setShowExitConfirm(true);
      return false; // Block navigation, let modal handle it
    },
  });

  // Combo system
  const [comboLevel, setComboLevel] = useState<number>(0);
  const [lastWordTime, setLastWordTime] = useState<number | null>(null);
  const comboTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const comboLevelRef = useRef<number>(0);
  const lastWordTimeRef = useRef<number | null>(null);

  // Combo shield system
  const comboShieldsUsedRef = useRef<number>(0);

  // NOTE: the combo-window countdown (~10 Hz RAF) is owned by
  // `ComboDisplayConnected` so its state doesn't cascade through
  // PlayerInGameView → InGameScreen → PortraitLayout on every tick — that
  // cascade stole frame budget from drag-time grid rendering on mobile MP
  // classic ("UI feels stuck during selection"). Only `lastWordTime` (which
  // changes once per accepted word) is threaded down; the connected wrapper
  // computes `comboTimeRemaining` + `comboDanger` locally.

  // Tournament state
  const [tournamentData, _setTournamentData] = useState<TournamentData | null>(null);

  // CrazyGames lifecycle + MP start/end telemetry (usePlayerRoundTelemetry).
  usePlayerRoundTelemetry({
    gameActive, waitingForResults, leaderboard, username, comboLevel, tournamentData, gameMode,
    gameModeConfirmed, gameCode, humanPlayerCount, botPlayerCount, foundWords,
  });
  const [tournamentStandings, _setTournamentStandings] = useState<TournamentStanding[]>([]);
  const [showTournamentStandings, setShowTournamentStandings] = useState<boolean>(false);

  // Word feedback state
  const [_showWordFeedback, setShowWordFeedback] = useState<boolean>(false);
  const [_wordToVote, setWordToVote] = useState<WordToVote | null>(null);

  // Earthquake/Fire Round state
  const [earthquakeState, setEarthquakeState] = useState<'idle' | 'warning' | 'shaking' | 'fire-round'>('idle');
  const [fireRoundActive, setFireRoundActive] = useState(false);
  const [fireRoundRemaining, setFireRoundRemaining] = useState(0);


  // First-time achievement tracking (only for new players)
  const { pendingAchievement, triggerAchievement, clearAchievement } = useFirstTimeAchievement();
  const isNewPlayerRef = useFirstTimeTracking(foundWords, comboLevel, gameActive, triggerAchievement);

  const totalGameTimeRef = useRef<number>(180); // Default 3 minutes, updated on game start

  // Music transitions: lobby → in-game → urgent → earthquake → results
  const { handleGameStartMusic } = usePlayerMusic({
    gameActive,
    clockStore: roundClock.store,
    waitingForResults,
    earthquakeState,
    totalGameTimeRef,
  });

  // Use custom hook for socket events (now uses GameStateContext - no more prop drilling!)
  usePlayerSocketEvents({
    socket,
    t,
    inputRef,
    username,
    queueAchievement,
    playComboSound,
    fireRoundActive,
    onShowResults,
    setShowWordFeedback,
    setWordToVote,
    setEarthquakeState,
    setFireRoundActive,
    setFireRoundRemaining,
    comboLevelRef,
    lastWordTimeRef,
    setComboLevel,
    setLastWordTime,
    comboTimeoutRef,
    comboShieldsUsedRef,
    intentionalExitRef,
    totalGameTimeRef,
    // Timer sync for multiplayer
    gameTimer,
    // Start music immediately when startGame event is received for better synchronization
    onGameStart: handleGameStartMusic,
  });


  // Keep refs in sync with state for use in callbacks
  useEffect(() => {
    comboLevelRef.current = comboLevel;
  }, [comboLevel]);

  useEffect(() => {
    lastWordTimeRef.current = lastWordTime;
  }, [lastWordTime]);


  // Activate game when countdown animation completes
  const freshStartPending = useShowStartAnimation();
  const countdownSeenRef = useRef(false);
  useEffect(() => {
    if (showModeReveal || showStartAnimation) countdownSeenRef.current = true;
  }, [showModeReveal, showStartAnimation]);
  useEffect(() => {
    if (shouldActivateRound({
      showModeReveal, showStartAnimation, hasBoard: !!letterGrid, remainingTime: hasTimeLeft ? 1 : 0, gameActive, waitingForResults,
      freshStartPending, countdownSeen: countdownSeenRef.current,
    })) {
      logger.log('[PLAYER] Countdown animation complete, activating game');
      countdownSeenRef.current = false;
      useGameStore.setState({ showStartAnimation: false });
      setGameActive(true);
      // Resume internal timer so local countdown ticks between server syncs.
      // reset() sets internalPaused=true (autoStart=false), and nothing else clears it.
      timerResume();
    }
  }, [showModeReveal, showStartAnimation, letterGrid, hasTimeLeft, gameActive, waitingForResults, freshStartPending, timerResume]);

  // Auto-dismiss mode reveal, then trigger countdown. Kept short (1.1s) so the
  // splash → 3-2-1 handoff reads as one quick flourish rather than two separate
  // full-screen "screens" — the laggy mid-start screen-switching players reported.
  // MP enters round same for first-time + returning players (no cozy fork).
  useEffect(() => {
    if (!showModeReveal) return;
    const timer = setTimeout(() => {
      dispatchReveal({ type: 'endReveal' });
    }, 1100);
    return () => clearTimeout(timer);
  }, [showModeReveal]);

  // Clear shuffling grid when game starts
  useEffect(() => {
    if (gameActive) {
      setShufflingGrid(null);
    }
  }, [gameActive, setShufflingGrid]);


  useClearStaleWordsOnMount();
  useEffect(() => () => {
    if (comboTimeoutRef.current) {
      clearTimeout(comboTimeoutRef.current);
      comboTimeoutRef.current = null;
    }
  }, []);

  // Handle pending game start (results screen → next round, or reconnect)
  usePendingGameStart({
    pendingGameStart, socket, onGameStartConsumed, handleGameStartMusic, timerReset, timerSetTime,
    setFoundWords, setLetterGrid, setMinWordLength, setShowModeReveal, setShowStartAnimation,
    pendingMessageIdRef, revealedMessageIdRef, totalGameTimeRef,
  });


  // Word submission handler - adds word with pending validation state
  // Uses WordDetail type from GameStateContext
  const handleWordSubmit = useCallback((formedWord: string, meta?: { inputMethod?: 'kb' | 'drag' }) => {
    setFoundWords(prev => [...prev, {
      word: formedWord,
      score: 0, // Will be updated when validated
      validated: false, // Pending validation - will be updated by usePlayerWordEvents
      isDuplicate: false,
      inputMethod: meta?.inputMethod ?? 'drag',
    }]);
  }, [setFoundWords]);

  // Map WordDetail (from context) to FoundWord (expected by components)
  // This ensures type compatibility between context and view components
  const mappedFoundWords = useMemo(() =>
    foundWords.map(w => ({
      word: w.word,
      isValid: w.validated === true ? true : w.validated === false ? null : null,
      score: w.score,
      duplicate: w.isDuplicate,
      comboBonus: w.comboBonus,
      fireRoundBonus: w.fireRoundBonus,
      inputMethod: w.inputMethod,
    })),
    [foundWords]
  );

  // Reset combo handler (for client-side duplicate detection)
  const handleResetCombo = useCallback(() => {
    resetComboState(
      { comboLevelRef, lastWordTimeRef, comboTimeoutRef },
      { setComboLevel, setLastWordTime }
    );
  }, []);

  return {
    t, dir, socket, waitingForResults, letterGrid, hasTimeLeft, roundClock, teacherPaused, onClockZero, onClockStall, gameActive, showModeReveal, showStartAnimation,
    dispatchReveal, setShowStartAnimation, pendingMessageIdRef, isGameLoading, resolvedGameLanguage, playersReady,
    showQR, setShowQR, showExitConfirm, setShowExitConfirm, handleExitRoom, confirmExitRoom, handleNameChange,
    handleAvatarChange, readyUsernames, isReady, toggleReady, readyInFlight, leaderboard, foundWords, gameMode,
    isNewPlayerRef, pendingAchievement, clearAchievement, shufflingGrid, minWordLength, comboLevel,
    comboLevelRef, lastWordTime, mappedFoundWords, totalBoardWords, tournamentData, tournamentStandings,
    showTournamentStandings, setShowTournamentStandings, handleWordSubmit, handleResetCombo, hints, earthquakeState,
    fireRoundActive, fireRoundRemaining, boardTheme, totalGameTimeRef,
  };
}
