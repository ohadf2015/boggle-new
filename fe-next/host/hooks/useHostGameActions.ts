/**
 * useHostGameActions - Game action handlers for HostView
 *
 * Encapsulates all game lifecycle actions:
 * - Start game / tournament
 * - Stop game
 * - Exit room
 * - Reset game
 * - Cancel tournament
 */

import React, { useCallback, useRef, useState, type RefObject } from 'react';
import { Socket } from 'socket.io-client';
import { neoErrorToast, neoInfoToast, TOAST_ICONS } from '@/components/NeoToast';
import { clearSessionPreservingUsername } from '@/utils/session';
import { generateRandomTable } from '@/utils/utils';
import { DIFFICULTIES } from '@/utils/consts';
import logger from '@/utils/logger';
import { BOOST_TOKEN_STORAGE_KEY } from '@/hooks/useBoostClaim';
import type { Language, LetterGrid, DifficultyLevel } from '@/types';
import type { TournamentData } from './useHostViewState';
import type { BoardTheme } from '@/shared/types/socket';
import { useGameMode, useHostSelectedGameMode } from '@/hooks/gameState';
import { fixedRoundSeconds } from '@/shared/utils/fixedRoundTimer';
import { DEFAULT_MP_MODE } from '@/lib/multiplayer/mpModes';

interface UseHostGameActionsOptions {
  socket: Socket | null;
  gameCode: string;
  username: string;
  t: (key: string, fallback?: string) => string;

  // Settings
  difficulty: DifficultyLevel;
  timerValue: number;
  minWordLength: number;
  hostPlaying: boolean;
  gameType: 'regular' | 'tournament';
  tournamentRounds: number;
  roomLanguage: Language;
  wordsForBoard: string[];
  boardTheme: BoardTheme | null;

  // State
  playersCount: number;
  tournamentData: TournamentData | null;

  // State setters
  setTableData: React.Dispatch<React.SetStateAction<LetterGrid>>;
  setRemainingTime: (time: number | null) => void;
  setShowStartAnimation: React.Dispatch<React.SetStateAction<boolean>>;
  setPlayerWordCounts: (counts: Record<string, number>) => void;
  setPlayerScores: (scores: Record<string, number>) => void;
  setHostFoundWords: React.Dispatch<React.SetStateAction<string[]>>;
  setHostAchievements: (achievements: string[]) => void;
  setTournamentCreating: React.Dispatch<React.SetStateAction<boolean>>;
  setTournamentData: React.Dispatch<React.SetStateAction<TournamentData | null>>;
  setGameType: React.Dispatch<React.SetStateAction<'regular' | 'tournament'>>;
  setFinalScores: React.Dispatch<React.SetStateAction<any>>;
  setGameStarted: React.Dispatch<React.SetStateAction<boolean>>;
  setShowExitConfirm: React.Dispatch<React.SetStateAction<boolean>>;
  setShowCancelTournamentDialog: React.Dispatch<React.SetStateAction<boolean>>;
  setShowQR: React.Dispatch<React.SetStateAction<boolean>>;
  setShowSoloConfirm: React.Dispatch<React.SetStateAction<boolean>>;

  // Refs
  intentionalExitRef: RefObject<boolean>;
  tournamentTimeoutRef: RefObject<NodeJS.Timeout | null>;

  /**
   * Reset MP state IN PLACE and return to the lobby without a page reload —
   * PageClient's proven `handleExitToLobby`. When provided, confirmExitRoom
   * delegates to it instead of `window.location.reload()`, which blanks the
   * Capacitor WebView (the "exit MP → black screen" report). Optional so the
   * hook keeps the legacy reload fallback when unwired.
   */
  onExitToLobby?: () => void;

  /** exp-mp-duo-bot-v1: ask the server for a third-seat bot if the room starts 1v1. */
  duoBot?: boolean;
}

export interface UseHostGameActionsReturn {
  startGame: () => void;
  confirmSoloStart: () => void;
  startSoloDemoWithBots: () => (() => void);
  stopGame: () => void;
  handleExitRoom: () => void;
  confirmExitRoom: () => void;
  handleCancelTournament: () => void;
  handleStartNewGame: (options?: { gameMode?: string }) => void; // gameMode pins the restart; omitted = old re-roll
  handleNextRound: () => void;
  handleShowQR: () => void;
  handleCancelTournamentDialog: () => void;
  handleHostWordSubmit: (word: string) => void;
  regenerateBoard: () => void;
  /** True once the host confirms exit; fed to useNavigationGuard to skip the go(-1) teardown race. */
  leaving: boolean;
}

export function useHostGameActions(options: UseHostGameActionsOptions): UseHostGameActionsReturn {
  const gameMode = useGameMode();
  // Send the host's persistent intent (can be 'random'), not the resolved gameMode
  // — otherwise a "random" pick locks to the rolled result on subsequent rounds.
  const hostSelectedGameMode = useHostSelectedGameMode();
  const {
    socket,
    gameCode,
    username,
    t,
    difficulty,
    timerValue,
    minWordLength,
    hostPlaying,
    gameType,
    tournamentRounds,
    roomLanguage,
    wordsForBoard,
    boardTheme,
    playersCount,
    tournamentData,
    setTableData,
    setRemainingTime,
    setPlayerWordCounts,
    setPlayerScores,
    setHostFoundWords,
    setHostAchievements,
    setTournamentCreating,
    setTournamentData,
    setGameType,
    setFinalScores,
    setGameStarted,
    setShowExitConfirm,
    setShowCancelTournamentDialog,
    setShowQR,
    setShowSoloConfirm,
    intentionalExitRef,
    tournamentTimeoutRef,
    onExitToLobby,
    duoBot = false,
  } = options;

  const startGameLockRef = useRef(false);

  /** Core game-start logic shared by startGame and confirmSoloStart */
  const executeStartGame = useCallback(() => {
    // Debounce: prevent double-click from emitting startGame twice
    if (startGameLockRef.current) {
      // debug: this is the debounce doing its job, not a fault.
      logger.debug('[HOST] Start game already in progress, ignoring duplicate');
      return;
    }

    // Validate socket connection BEFORE taking the lock so a transient
    // disconnect doesn't jam retries for the 3s debounce window.
    if (!socket || !socket.connected) {
      // debug: the player already gets the toast below, and there is nothing
      // server-side to act on. warn() shipped it to Sentry as an error.
      logger.debug('[HOST] Cannot start game: socket not connected');
      neoErrorToast(t('hostView.connectionLost', 'Connection lost. Please refresh.'), { icon: TOAST_ICONS.plug, duration: 4000 });
      return;
    }

    startGameLockRef.current = true;
    setTimeout(() => { startGameLockRef.current = false; }, 3000);

    // Tournament creation
    if (gameType === 'tournament' && !tournamentData) {
      setTournamentCreating(true);
      socket.emit('createTournament', {
        name: 'Tournament',
        totalRounds: tournamentRounds,
        timerSeconds: timerValue * 60,
        difficulty: difficulty,
        language: roomLanguage,
      });

      tournamentTimeoutRef.current = setTimeout(() => {
        if (!tournamentData) {
          setTournamentCreating(false);
          neoErrorToast(t('hostView.tournamentCreateFailed'), {
            icon: TOAST_ICONS.xCircle,
            duration: 5000,
          });
        }
      }, 5000);
      return;
    }

    // Tournament round
    if (gameType === 'tournament' && tournamentData) {
      socket.emit('startTournamentRound');
      return;
    }

    // Regular game — blast mode always uses 6x6 grid
    const difficultyConfig = DIFFICULTIES[difficulty] ?? DIFFICULTIES.MEDIUM;
    const rows = gameMode === 'blast' ? 6 : difficultyConfig.rows;
    const cols = gameMode === 'blast' ? 6 : difficultyConfig.cols;
    const embedWords = roomLanguage !== 'ja' ? wordsForBoard : [];
    const newTable = generateRandomTable(rows, cols, roomLanguage, embedWords);

    if (!newTable || !Array.isArray(newTable) || newTable.length === 0) {
      logger.error('[HOST] Failed to generate letter grid', { difficulty, gameMode, rows, cols });
      return;
    }

    setTableData(newTable);
    // Wheel-rush is design-locked to its 1-minute round; the lobby tile reads the same source.
    const seconds = fixedRoundSeconds(hostSelectedGameMode) ?? timerValue * 60;
    // The server's startGame seeds the clock with the countdown. A value here (or last round's
    // leftover) let the host activate and tick before the 3-2-1 even began.
    setRemainingTime(null);
    // NOTE: Do NOT trigger the start animation optimistically here. The host's
    // 3-2-1-GO countdown is driven by the server `startGame` broadcast (see
    // useHostGameEvents.handleStartGame) — the exact same trigger players use.
    // Starting it on click put the host a full network round-trip ahead of the
    // players, so the game appeared to start at different times. Letting the
    // broadcast drive both keeps host and players in sync.
    setPlayerWordCounts({});
    setPlayerScores({});
    setHostFoundWords([]);
    setHostAchievements([]);

    // Read cached boost token BEFORE emit so the server registers the boost
    // atomically with state transition. The prior separate `boost:apply` emit
    // raced submitWord — first words could land before the boost was stashed.
    let boostToken: string | undefined;
    const rawBoost = typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem(BOOST_TOKEN_STORAGE_KEY(gameCode))
      : null;
    if (rawBoost) {
      try {
        const parsed = JSON.parse(rawBoost) as { token?: string };
        if (parsed?.token) boostToken = parsed.token;
      } catch {
        // Ignore parsing errors — startGame proceeds without a boost.
      }
    }

    logger.info('[HOST] Starting game with', playersCount, 'players');
    socket.emit('startGame', {
      letterGrid: newTable,
      timerSeconds: seconds,
      language: roomLanguage,
      hostPlaying: hostPlaying,
      minWordLength: minWordLength,
      difficulty: difficulty,
      boardTheme: boardTheme,
      gameMode: hostSelectedGameMode || DEFAULT_MP_MODE,
      tvMode: !hostPlaying,
      ...(boostToken ? { boostToken } : {}),
      ...(duoBot ? { duoBot: true } : {}),
    });
    // No success toast here: the MP countdown stage is the GO moment (a toast
    // reading "GO! You're in!" repeated it on top of the countdown).
  }, [
    playersCount,
    gameType,
    tournamentData,
    socket,
    t,
    timerValue,
    difficulty,
    roomLanguage,
    wordsForBoard,
    hostPlaying,
    minWordLength,
    boardTheme,
    tournamentRounds,
    setTableData,
    setRemainingTime,
    setPlayerWordCounts,
    setPlayerScores,
    setHostFoundWords,
    setHostAchievements,
    setTournamentCreating,
    tournamentTimeoutRef,
    gameMode,
    hostSelectedGameMode,
    gameCode,
    duoBot,
  ]);

  /** Public startGame — shows solo confirmation if host is alone */
  const startGame = useCallback(() => {
    // playersCount includes the host, so subtract 1 when host is playing
    const otherPlayers = hostPlaying ? playersCount - 1 : playersCount;

    // No players at all (host not playing and nobody joined)
    if (otherPlayers <= 0 && !hostPlaying) {
      logger.warn('[HOST] Cannot start game: no players');
      neoErrorToast(t('hostView.noPlayers', 'No players in lobby'), { icon: TOAST_ICONS.alertTriangle, duration: 3000 });
      return;
    }

    // Solo host with no other players — ask for confirmation
    if (otherPlayers <= 0 && hostPlaying) {
      setShowSoloConfirm(true);
      return;
    }

    executeStartGame();
  }, [playersCount, hostPlaying, t, executeStartGame, setShowSoloConfirm]);

  /** Called when user confirms they want to play solo with bots */
  const confirmSoloStart = useCallback(() => {
    setShowSoloConfirm(false);
    executeStartGame();
  }, [executeStartGame, setShowSoloConfirm]);

  /**
   * Classroom teacher demo: fill the room with bots and then start the game.
   * This is distinct from confirmSoloStart because:
   * - confirmSoloStart expects playersCount to already pass the guard (host is playing)
   * - For a non-playing teacher (TV mode), playersCount must be > 0 BEFORE starting
   * - So we emit setAutoFill first, wait for roster update, then call startGame
   * Emits 'setAutoFill' to the server. Returns a callback to call when bots are seated.
   */
  const startSoloDemoWithBots = useCallback((): (() => void) => {
    // Classroom teacher must be non-playing (hostPlaying=false)
    if (hostPlaying) {
      neoErrorToast(t('hostView.demoBotsFailed', 'Demo unavailable in player mode'), { icon: TOAST_ICONS.alertTriangle });
      return () => {}; // no-op
    }

    // Emit setAutoFill to the server; it will broadcast an updated roster with bots
    // Copy from HostPreGameView.tsx:422 — established pattern for this product
    socket?.emit('setAutoFill', { enabled: true, targetCount: 3 });

    // Returned callback is invoked by the caller only once the roster actually
    // shows seated bots. Do NOT re-check playersCount in here: this closure is
    // created at click time, so it would capture the pre-fill count (0) and
    // refuse forever. The live count is the caller's effect dependency.
    return () => {
      executeStartGame();
    };
  }, [hostPlaying, socket, executeStartGame, t]);

  const stopGame = useCallback(() => {
    socket?.emit('endGame', { gameCode });
    setRemainingTime(null);
    setGameStarted(false);
    // Host pressed X — do not auto-advance to the next game on the results page.
    // StickyReadyBar reads this flag on mount to keep its 35s countdown cancelled.
    try { sessionStorage.setItem('mp-auto-advance-cancelled', '1'); } catch {}
    neoInfoToast(t('hostView.gameStopped'), { icon: TOAST_ICONS.stopCircle });
  }, [socket, gameCode, t, setRemainingTime, setGameStarted]);

  // True once the host confirms exit — passed to useNavigationGuard so its
  // teardown skips the go(-1) that races the reload and blanks the WebView.
  const [leaving, setLeaving] = useState(false);

  const handleExitRoom = useCallback(() => {
    setShowExitConfirm(true);
  }, [setShowExitConfirm]);

  const confirmExitRoom = useCallback(() => {
    intentionalExitRef.current = true;

    // Signal the navigation guard we're leaving (batched with setGameStarted(false)
    // → one commit where the guard's render-time leavingRef is true at teardown, so
    // it skips the go(-1) that races the reload and blanks the native WebView).
    setLeaving(true);

    // Disable navigation guard BEFORE navigation to prevent native browser prompt
    setGameStarted(false);

    // Preferred path: reset MP state IN PLACE via PageClient's proven
    // handleExitToLobby (emits the same graceful leaveRoom, clears session,
    // strips the ?room= param — NO reload, NO socket.disconnect). The legacy
    // hard reload below blanks the Capacitor WebView.
    if (onExitToLobby) {
      onExitToLobby();
      return;
    }

    // Legacy fallback (callback not wired): hard reload.
    clearSessionPreservingUsername(username);
    // Persist the intentional-exit flag in sessionStorage so the post-reload
    // boot path skips auto-rejoin. The ref alone is gone after reload.
    try { sessionStorage.setItem('boggle_intentional_exit', '1'); } catch { /* blocked */ }
    // Room-centric exit: the host LEAVES (like any player) rather than nuking the
    // room. The server's leaveRoom MIGRATES host to an eligible successor (or
    // closes only if no one remains) — the same graceful path a host disconnect
    // already takes. closeRoom unconditionally deleted the room, kicking everyone
    // even mid-game. ("Stop Game" / endGame is the separate end-for-all action.)
    socket?.emit('leaveRoom', { gameCode, username });
    setTimeout(() => {
      socket?.disconnect();
      window.location.reload();
    }, 100);
  }, [socket, gameCode, username, intentionalExitRef, setGameStarted, onExitToLobby]);

  const handleCancelTournament = useCallback(() => {
    if (!socket || !tournamentData) return;
    socket.emit('cancelTournament');
    setShowCancelTournamentDialog(false);
    setTournamentData(null);
    setGameType('regular');
    neoErrorToast(t('hostView.tournamentCancelled', 'Tournament cancelled'), {
      icon: TOAST_ICONS.xCircle,
      duration: 3000,
    });
  }, [socket, tournamentData, t, setShowCancelTournamentDialog, setTournamentData, setGameType]);

  const handleStartNewGame = useCallback((options?: { gameMode?: string }) => {
    // Reuse the same lock as startGame to prevent duplicate emissions
    if (startGameLockRef.current) {
      logger.warn('[HOST] handleStartNewGame already in progress, ignoring duplicate');
      return;
    }
    startGameLockRef.current = true;
    setTimeout(() => { startGameLockRef.current = false; }, 3000);

    socket?.emit('resetGame', { gameCode }, (response: { success: boolean; error?: string; gameState?: string }) => {
      if (response?.success) {
        setFinalScores(null);
        setGameType('regular');
        logger.log('[HOST] Game reset confirmed by server, state:', response.gameState);

        // Immediately start a new game - skip the waiting room
        // This includes all current players and any waiting room players
        const difficultyConfig = DIFFICULTIES[difficulty] ?? DIFFICULTIES.MEDIUM;
        const rows = gameMode === 'blast' ? 6 : difficultyConfig.rows;
        const cols = gameMode === 'blast' ? 6 : difficultyConfig.cols;
        const embedWords = roomLanguage !== 'ja' ? wordsForBoard : [];
        const newTable = generateRandomTable(rows, cols, roomLanguage, embedWords);

        if (!newTable || !Array.isArray(newTable) || newTable.length === 0) {
          logger.error('[HOST] Failed to generate letter grid on restart', { difficulty, gameMode });
          return;
        }

        setTableData(newTable);
        const seconds = fixedRoundSeconds(hostSelectedGameMode) ?? timerValue * 60;
        setRemainingTime(null);
        // Animation is driven by the server `startGame` broadcast (same as
        // players) — see the sync note in executeStartGame. Don't start it
        // optimistically or the host runs ahead of the players.
        setPlayerWordCounts({});
        setPlayerScores({});
        setHostFoundWords([]);
        setHostAchievements([]);

        socket?.emit('startGame', {
          letterGrid: newTable,
          timerSeconds: seconds,
          language: roomLanguage,
          hostPlaying: hostPlaying,
          minWordLength: minWordLength,
          difficulty: difficulty,
          boardTheme: boardTheme,
          gameMode: options?.gameMode || hostSelectedGameMode || DEFAULT_MP_MODE,
          tvMode: !hostPlaying,
        });
        // No success toast — the countdown stage is the GO (see executeStartGame).
      } else {
        neoErrorToast(t('hostView.resetFailed', 'Failed to reset game'), {
          icon: TOAST_ICONS.xCircle,
          duration: 3000,
        });
        logger.debug('[HOST] Game reset failed:', response?.error);
      }
    });
  }, [
    socket, t, setFinalScores, setGameType, difficulty, timerValue, roomLanguage,
    wordsForBoard, hostPlaying, minWordLength, boardTheme, gameMode, hostSelectedGameMode, gameCode,
    setTableData, setRemainingTime,
    setPlayerWordCounts, setPlayerScores, setHostFoundWords, setHostAchievements
  ]);

  const handleNextRound = useCallback(() => {
    setFinalScores(null);
    socket?.emit('startTournamentRound');
  }, [socket, setFinalScores]);

  const handleShowQR = useCallback(() => setShowQR(true), [setShowQR]);

  const handleCancelTournamentDialog = useCallback(() => {
    setShowCancelTournamentDialog(true);
  }, [setShowCancelTournamentDialog]);

  const handleHostWordSubmit = useCallback((formedWord: string) => {
    setHostFoundWords((prev: string[]) => [...prev, formedWord]);
  }, [setHostFoundWords]);

  /**
   * Regenerate the board with new words
   * This allows the host to get a fresh board before starting the game
   */
  const regenerateBoard = useCallback(() => {
    if (!socket) return;

    // Request new words from server — blast mode always uses 6x6
    const difficultyConfig = DIFFICULTIES[difficulty];
    const rows = gameMode === 'blast' ? 6 : difficultyConfig.rows;
    const cols = gameMode === 'blast' ? 6 : difficultyConfig.cols;
    socket.emit('getWordsForBoard', {
      language: roomLanguage,
      boardSize: { rows, cols },
    });

    // The new words will be received via socket event and stored in wordsForBoard
    // Generate a new board immediately with current words (will be updated when new words arrive)
    const embedWords = roomLanguage !== 'ja' ? wordsForBoard : [];
    const newTable = generateRandomTable(rows, cols, roomLanguage, embedWords);

    setTableData(newTable);

    neoInfoToast(t('hostView.boardRegenerated', 'Board regenerated!'), {
      duration: 2000,
    });
  }, [socket, difficulty, roomLanguage, wordsForBoard, t, setTableData, gameMode]);

  return {
    startGame,
    confirmSoloStart,
    startSoloDemoWithBots,
    stopGame,
    handleExitRoom,
    confirmExitRoom,
    handleCancelTournament,
    handleStartNewGame,
    handleNextRound,
    handleShowQR,
    handleCancelTournamentDialog,
    handleHostWordSubmit,
    regenerateBoard,
    leaving,
  };
}

export default useHostGameActions;
