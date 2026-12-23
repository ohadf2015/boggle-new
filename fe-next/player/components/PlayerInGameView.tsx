'use client';

import { blastSubmitPayload } from '@/shared/utils/blastServerSync';
import React, { memo, useCallback } from 'react';
import type { Socket } from 'socket.io-client';
import dynamic from 'next/dynamic';
import InGameScreen from '../../components/game/InGameScreen';
import { GameLoadingFallback } from '@/components/ui/GameLoadingFallback';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';

const WordHuntGame = dynamic(
  () => import('@/components/wordhunt/WordHuntGame').then(m => ({ default: m.WordHuntGame })),
  { ssr: false, loading: () => <GameLoadingFallback /> },
);
const MpWordWheel = dynamic(
  () => import('@/components/multiplayer/wheel/MpWordWheel').then(m => ({ default: m.MpWordWheel })),
  { ssr: false, loading: () => <GameLoadingFallback /> },
);
const VocabQuizView = dynamic(
  () => import('@/components/education/vocabQuiz/VocabQuizView').then(m => ({ default: m.VocabQuizView })),
  { ssr: false, loading: () => <GameLoadingFallback /> },
);
const WordTowerVersus = dynamic(
  () => import('@/components/wordTower/WordTowerVersus').then(m => ({ default: m.WordTowerVersus })),
  { ssr: false, loading: () => <GameLoadingFallback /> },
);
// Lightweight gridless versus views (no pixi/gsap) — static-imported so they
// never race jsdom teardown via a deferred dynamic import. WordTower stays
// dynamic above because it pulls the pixi scene.
import { CrosswordVersus } from '@/components/multiplayer/crossword/CrosswordVersus';
import { WordcraftLiveView } from '@/components/multiplayer/wordcraft/WordcraftLiveView';
import type { LetterGrid, Language, TournamentStanding } from '@/shared/types/game';
import type { BoardTheme } from '@/shared/types/socket';
import { PhoneBossStrip } from '@/components/education/boss/PhoneBossStrip';
import { LessonClaimToast } from '@/components/education/live/LessonClaimToast';
import { ClassroomRoundDock } from '@/components/education/live/ClassroomRoundDock';
import { ClassroomStreakFlame } from '@/components/education/economy/ClassroomStreakFlame';
import { useRivalPresent } from '@/components/education/live/rivalPresence';
import { useBossActive } from '@/stores/classroomBossStore';
import { PhoneSiegeStrip } from '@/components/education/siege/PhoneSiegeStrip';
import { useSiegeActive } from '@/stores/classroomSiegeStore';
import { getMpInGameContainerClass, getMpInGamePlaceholderClass } from '@/lib/multiplayer/inGameContainerClass';
import { useDesktopShellEnabled } from '@/hooks/useDesktopShellEnabled';
import { useIsVocabQuizRoom } from '@/components/education/vocabQuiz/useIsVocabQuizRoom';
import { MpDesktopShellFrame } from '@/components/multiplayer/desktop/MpDesktopShellFrame';
import type { MpRosterUserLike } from '@/lib/multiplayer/roster';
import { useAuth } from '@/contexts/AuthContext';
import {
  useGameMode,
  useGameModeConfirmed,
  useGameStore,
  useBlastBoardClearedByLocal,
} from '@/hooks/gameState/store';
import { useReconnectFlow } from '@/lib/multiplayer/useReconnectFlow';
import { useRoundPendingWords, PendingWordChips } from '@/components/multiplayer/round/useRoundPendingWords';
import { useRoundToastLane } from '@/components/multiplayer/round/useRoundToastLane';
import { PlayerRoundDialogs } from './in-game/PlayerRoundDialogs';
import type { PlayerFoundWord, PlayerHintsState, PlayerLeaderboardEntry, PlayerTournamentData } from './in-game/types';
import { ReconnectingOverlay } from '@/components/multiplayer/ReconnectingOverlay';
import { MpBonusPill } from '@/components/multiplayer/MpBonusPill';
import { RoundClock } from '../roundClock';
import { MPGameAbortedModal } from '@/components/multiplayer/MPGameAbortedModal';
import { useEduLiveSurfaces } from '@/components/education/live/eduLiveSurfaces';
import { useMpExit } from '@/hooks/useMpExit';
import { MpRoundShell, isRoundFrameMode } from '@/components/multiplayer/round/MpRoundShell';
import { MpBlastCanvas } from '@/components/multiplayer/round/MpBlastCanvas';
import { MP_ROUND_CONTAINER_CLASS, MP_ROUND_CONTAINER_CLASSROOM_CLASS } from '@/components/multiplayer/round/roundContainer';
import { ClassroomBoardProvider } from '@/components/education/live/classroomBoard';

type HintsState = PlayerHintsState;
type FoundWord = PlayerFoundWord;
type LeaderboardEntry = PlayerLeaderboardEntry;
type TournamentData = PlayerTournamentData;

interface PlayerInGameViewProps {
  /** A classroom round: the shared board takes the sky skin. */
  classroom?: boolean;
  // Core props
  username: string;
  gameCode: string;
  t: (path: string, fallbackOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>) => string;
  dir: 'rtl' | 'ltr';
  socket: Socket | null;

  // Game state
  letterGrid: LetterGrid | null;
  shufflingGrid: LetterGrid | null;
  gameActive: boolean;
  showStartAnimation: boolean;
  gameLanguage: Language | null;
  minWordLength: number;
  comboLevel: number;
  comboLevelRef: React.MutableRefObject<number>;
  /**
   * Timestamp of the last accepted word — drives the combo-window countdown
   * inside `ComboDisplayConnected`. The 10 Hz RAF state used to live in
   * `PlayerView` and cascade through every memo boundary down here on every
   * tick; passing the trigger value instead of the derived state keeps the
   * shell stable during drag.
   */
  lastWordTime: number | null;

  // Player data
  foundWords: FoundWord[];
  leaderboard: LeaderboardEntry[];
  /**
   * The room's seat list (updateUsers). Merged into the desktop roster so the
   * joiner never reads "PLAYERS 0" before the first leaderboard update.
   */
  rosterUsers?: MpRosterUserLike[];
  totalBoardWords?: number | null;

  // Tournament
  tournamentData: TournamentData | null;
  tournamentStandings: TournamentStanding[];
  showTournamentStandings: boolean;
  setShowTournamentStandings: (show: boolean) => void;

  // UI state
  showExitConfirm: boolean;
  setShowExitConfirm: (show: boolean) => void;

  // Callbacks
  onExitRoom: () => void;
  onConfirmExit: () => void;
  onWordSubmit: (word: string) => void;
  onResetCombo?: () => void;

  // Hints (single-player mode)
  hints?: HintsState;

  // Earthquake/Fire Round
  earthquakeState?: 'idle' | 'warning' | 'shaking' | 'fire-round';
  fireRoundActive?: boolean;
  fireRoundRemaining?: number;

  // Board theme
  boardTheme?: BoardTheme | null;

  // Tutorial callback
  onShowTutorial?: () => void;

  // Blast multiplayer: total game duration for CircularTimer progress ring
  totalTime?: number;
}

// ==================== Component ====================

/**
 * PlayerInGameView - Main game view for players during active gameplay
 * Uses shared InGameScreen for the game UI with player-specific modals
 */
const PlayerInGameView = memo<PlayerInGameViewProps>(({
  classroom = false, username, gameCode, t, dir, socket, letterGrid, shufflingGrid, gameActive, showStartAnimation,
  gameLanguage, minWordLength, comboLevel, comboLevelRef, lastWordTime, foundWords,
  leaderboard, rosterUsers, totalBoardWords, tournamentData, tournamentStandings, showTournamentStandings,
  setShowTournamentStandings, showExitConfirm, setShowExitConfirm, onExitRoom, onConfirmExit, onWordSubmit,
  onResetCombo, hints, earthquakeState, fireRoundActive, fireRoundRemaining, boardTheme, onShowTutorial,
  totalTime,
}): React.ReactElement | null => {
  // Get player's game history for trail display logic
  const { profile } = useAuth();

  // Sound effects for MP Blast board cleared celebration
  const { playEpicVictorySound } = useSoundEffects();

  // Game mode state from Zustand
  const gameMode = useGameMode();
  const gameModeConfirmed = useGameModeConfirmed();
  const gameDuration = useGameStore((s) => s.gameDuration);
  const setBlastBoardClearedByLocal = useGameStore((s) => s.setBlastBoardClearedByLocal);

  // Mode-overlay state subscribed inside InGameScreen — keeps this view
  // from re-rendering on irrelevant store updates when gameMode isn't classic.

  const { pendingWords, enqueuePending, dismissPending } = useRoundPendingWords(socket, username);
  // Shared toasters (achievement capsule, react-hot-toast) stay off the round HUD.
  useRoundToastLane();

  const mpExit = useMpExit();
  const AbortedModal = useEduLiveSurfaces().AbortedModal ?? MPGameAbortedModal;
  const { isReconnecting, reconnectAttempt, maxReconnectAttempts, isServerUpdating, showAbortModal, triggerAbort } =
    useReconnectFlow({ gameCode, username, gameActive });

  const handleContinueSolo = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('mp_solo_handoff', JSON.stringify({ grid: letterGrid, gameCode }));
    }
    mpExit('continue-solo');
  }, [mpExit, letterGrid, gameCode]);

  // Blast multiplayer: emit word + comboType to server via socket
  const handleBlastWordWithCombo = useCallback((word: string, comboType: string | null, path?: Array<{ row: number; col: number }>) => {
    if (!socket) return;
    enqueuePending(word);
    socket.emit('submitWord', blastSubmitPayload(word, comboType, path));
  }, [socket, enqueuePending]);

  // Word hunt guess handler — emits to server
  const handleWordHuntGuess = useCallback((guess: string) => {
    if (!socket) return;
    socket.emit('submitTargetWord', { guess });
  }, [socket]);

  // Blast multiplayer: local player cleared the shared board
  const handleMPBoardCleared = useCallback(() => {
    setBlastBoardClearedByLocal(true);
    playEpicVictorySound();
  }, [setBlastBoardClearedByLocal, playEpicVictorySound]);

  // Desktop 3-column chassis (≥1024px + flag): wraps each mode's canvas with
  // roster/words/insight rails instead of a mobile grid floating in empty space.
  const shellEnabled = useDesktopShellEnabled();
  // Live Vocab Quiz rooms replace the board entirely.
  const isVocabQuizRoom = useIsVocabQuizRoom(socket);
  const bossActive = useBossActive();
  const siegeActive = useSiegeActive();

  // Wait for server to confirm mode before rendering — prevents one-frame classic flash
  // caused by the host handler setting tableData (React state) and gameMode (Zustand)
  // in separate calls, producing two render cycles.
  const duelOn = useRivalPresent();
  if (!gameModeConfirmed) return null;

  // Live Vocab Quiz — a classroom question round with no letter grid at all, so
  // it renders before the grid guard. Detected from the server's quiz traffic
  // rather than `gameMode`: the quiz is deliberately not a member of the
  // GameMode union (see shared/types/vocabQuiz), and the start payload that
  // mounts this view therefore carries a placeholder board mode.
  if (isVocabQuizRoom) {
    return <VocabQuizView socket={socket} username={username} t={t} />;
  }

  const roundDialogs = (
    <>
      <PlayerRoundDialogs
        t={t}
        tournamentData={tournamentData}
        tournamentStandings={tournamentStandings}
        showTournamentStandings={showTournamentStandings}
        setShowTournamentStandings={setShowTournamentStandings}
        showExitConfirm={showExitConfirm}
        setShowExitConfirm={setShowExitConfirm}
        onConfirmExit={onConfirmExit}
      />
      <MpBonusPill />

      {isReconnecting && gameActive && (
        <ReconnectingOverlay attempt={reconnectAttempt} maxAttempts={maxReconnectAttempts} onGiveUp={triggerAbort} isServerUpdating={isServerUpdating} />
      )}
      {showAbortModal && (
        <AbortedModal wordCount={foundWords.length} boardSeed={gameCode} onContinueSolo={handleContinueSolo} onReturnToLobby={onExitRoom} />
      )}
    </>
  );

  // Wheel-rush has no letter grid — render dedicated view before grid guard.
  // It still needs roundDialogs: its quit / "Back to lobby" buttons only open
  // the exit confirm, which lives there.
  if (gameMode === 'wheel-rush') {
    const wheelCanvas = (
      <RoundClock>{(remainingTime) => (
        <MpWordWheel
          socket={socket}
          username={username}
          leaderboard={leaderboard}
          onQuit={onExitRoom}
          t={t}
          remainingTime={remainingTime}
          totalTime={totalTime}
          isDesktopCanvas={shellEnabled}
          gameLanguage={gameLanguage}
        />
      )}</RoundClock>
    );
    if (shellEnabled) {
      return (
        <ClassroomBoardProvider value={classroom}>
          <div className={getMpInGameContainerClass(gameMode, { classroom })}>
            <RoundClock>{(remainingTime) => (
              <MpDesktopShellFrame
                gameMode={gameMode}
                canvas={wheelCanvas}
                leaderboard={leaderboard}
                users={rosterUsers}
                foundWords={foundWords}
                socket={socket}
                meId={username}
                roomId={gameCode}
                remainingTime={remainingTime}
                totalTime={totalTime}
              />
            )}</RoundClock>
          </div>
          {roundDialogs}
        </ClassroomBoardProvider>
      );
    }
    return (
      <ClassroomBoardProvider value={classroom}>
        {wheelCanvas}
        {roundDialogs}
      </ClassroomBoardProvider>
    );
  }

  // Gridless versus modes — per-player towers / crossword race.
  if (gameMode === 'word-tower' || gameMode === 'crossword') {
    return (
      <ClassroomBoardProvider value={classroom}>
        <RoundClock>{(remainingTime) => (gameMode === 'word-tower'
          ? <WordTowerVersus socket={socket} username={username} onQuit={onExitRoom} remainingTime={remainingTime} />
          : <CrosswordVersus socket={socket} username={username} onQuit={onExitRoom} remainingTime={remainingTime} />)}</RoundClock>
        {roundDialogs}
      </ClassroomBoardProvider>
    );
  }

  // Wordcraft — lesson-dealt solo race vs the Baron, no shared grid
  if (gameMode === 'wordcraft') {
    return (
      <ClassroomBoardProvider value={classroom}>
        <RoundClock>{(remainingTime) => <WordcraftLiveView socket={socket} username={username} t={t} remainingTime={remainingTime} />}</RoundClock>
      </ClassroomBoardProvider>
    );
  }

  // Use letterGrid or shufflingGrid
  const effectiveGrid = letterGrid || shufflingGrid;

  // Show placeholder if no grid — non-interactive skeleton so users don't
  // rage-click inert tiles while startGame is in flight.
  if (!effectiveGrid) {
    return (
      <div className={getMpInGamePlaceholderClass({ classroom })}>
        <div className="w-full max-w-2xl aspect-square grid grid-cols-4 gap-3 p-4 pointer-events-none" aria-label="Loading board">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={`placeholder-${i}`}
              className="aspect-square rounded-xl bg-slate-700/50 text-white edu-sky:text-edu-ink animate-pulse"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
      </div>
    );
  }

  // The active mode's game component. On desktop it becomes the shell's center
  // slot; on mobile/tablet it's rendered directly.
  const roundTotal = totalTime ?? (gameDuration || 0);
  const gameCanvas = gameMode === 'blast' ? (
        <MpBlastCanvas
          grid={effectiveGrid}
          username={username}
          socket={socket}
          totalTime={roundTotal}
          onQuit={onExitRoom}
          onWordWithComboType={handleBlastWordWithCombo}
          onBoardCleared={handleMPBoardCleared}
        />
      ) : gameMode === 'word-hunt' ? (
          <WordHuntGame
            grid={effectiveGrid}
            gameLanguage={gameLanguage}
            leaderboard={leaderboard}
            username={username}
            score={leaderboard.find(p => p.username === username)?.score ?? 0}
            onQuit={onExitRoom}
            onWordSubmit={onWordSubmit}
            onWordHuntGuess={handleWordHuntGuess}
            gameActive={gameActive}
            minWordLength={minWordLength}
            socket={socket}
            foundWords={foundWords}
            mpChrome
            totalGamesPlayed={profile?.total_games}
            teachFirstWord={!classroom && !tournamentData}
          />
      ) : (
        <RoundClock>{(remainingTime) => (
        <InGameScreen
          // Core identity
          username={username}
          gameCode={gameCode}
          isHost={false}
          isPlaying={true}
          mpChrome
          gameplayFocusMode={true}
          t={t}
          dir={dir}
          socket={socket}

          // Game state
          letterGrid={effectiveGrid}
          remainingTime={remainingTime}
          timerValue={gameDuration ? gameDuration / 60 : 2}
          gameActive={gameActive}
          showStartAnimation={showStartAnimation}
          gameLanguage={gameLanguage}
          minWordLength={minWordLength}
          comboLevel={comboLevel}
          comboLevelRef={comboLevelRef}
          lastWordTime={lastWordTime}

          // Player data
          foundWords={foundWords}
          leaderboard={leaderboard}
          totalBoardWords={totalBoardWords}

          // Callbacks
          onExitRoom={onExitRoom}
          onWordSubmit={onWordSubmit}
          onResetCombo={onResetCombo}

          // Tournament
          tournamentData={tournamentData}

          // Hints
          hints={hints}

          // Earthquake/Fire Round
          earthquakeState={earthquakeState}
          fireRoundActive={fireRoundActive}
          fireRoundRemaining={fireRoundRemaining}

          // Board theme
          boardTheme={boardTheme}

          // Game mode overlays
          gameMode={gameMode ?? undefined}
          onWordHuntGuess={handleWordHuntGuess}

          // Player experience (for keyboard trail inactivity threshold)
          totalGamesPlayed={profile?.total_games}
          teachFirstWord={!classroom && !tournamentData}

          // Tutorial callback
          onShowTutorial={onShowTutorial}
        />
        )}</RoundClock>
      );

  const roundFrame = isRoundFrameMode(gameMode);

  return (
    <ClassroomBoardProvider value={classroom}>
    <div className={roundFrame ? (classroom ? MP_ROUND_CONTAINER_CLASSROOM_CLASS : MP_ROUND_CONTAINER_CLASS) : getMpInGameContainerClass(gameMode, { classroom })}>
      {/* Classic, word-hunt and blast: the one round frame (HUD / roster /
          board, phone and desktop). */}
      {roundFrame ? (
        <RoundClock>{(remainingTime) => (
          <MpRoundShell
            desktopShell={shellEnabled}
            roomId={gameCode}
            meId={username}
            gameMode={gameMode}
            remainingTime={remainingTime}
            totalTime={roundTotal || null}
            leaderboard={leaderboard}
            users={rosterUsers}
            foundWords={foundWords}
            comboLevel={comboLevel}
            revealed={!showStartAnimation}
            onExit={onExitRoom}
            canvas={gameCanvas}
            socket={socket}
            bossStrip={bossActive ? <PhoneBossStrip /> : siegeActive ? <PhoneSiegeStrip socket={socket} me={username} /> : undefined}
            dock={<ClassroomRoundDock gameCode={gameCode} socket={socket} me={username} />}
            hudBadge={<ClassroomStreakFlame comboLevel={comboLevel} />}
            quietRank={duelOn}
          />
        )}</RoundClock>
      ) : (
        gameCanvas
      )}

      <PendingWordChips pendingWords={pendingWords} dismissPending={dismissPending} />
      {roundFrame && <LessonClaimToast socket={socket} me={username} t={t} dir={dir} />}

      {roundDialogs}
    </div>
    </ClassroomBoardProvider>
  );
});

// Display name for debugging
PlayerInGameView.displayName = 'PlayerInGameView';

export default PlayerInGameView;
