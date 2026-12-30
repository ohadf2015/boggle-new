'use client';

/**
 * PlayerView — the joiner's phase router. All state and effects live in
 * `usePlayerPhase` (+ usePendingGameStart); this file only picks what to show:
 * loading, waiting room, "tallying the scores", or the round with its
 * mode-reveal / countdown overlays. Views render inside their piece's screen
 * stub (PlayerLobbyScreen, MpRoundScreen, MpCountdown). FROZEN after FOUNDATION.
 */
import { useClassroomBossSocket } from '@/hooks/useClassroomBossSocket';
import React, { memo, useMemo } from 'react';
import GoRipplesAnimation from '../components/GoRipplesAnimation';
import PlayerWaitingView from './components/PlayerWaitingView';
import PlayerInGameView from './components/PlayerInGameView';
import FirstTimeAchievement from '../components/game/FirstTimeAchievement';
import ModeRevealOverlay from '@/components/game/ModeRevealOverlay';
import { Loader2 } from 'lucide-react';
import { sendCountdownComplete, consumeStashedMessageId } from '@/shared/utils/gameEventUtils';
import { useBoardWaitingScreen } from '@/components/education/vocabQuiz/useIsVocabQuizRoom';
import { PlayerLobbyScreen } from '@/components/multiplayer/lobby/PlayerLobbyScreen';
import { MpRoundScreen } from '@/components/multiplayer/round/MpRoundScreen';
import { ResultsPendingPanel } from '@/components/multiplayer/round/ResultsPendingPanel';
import { MpCountdown } from '@/components/multiplayer/round/MpCountdown';
import { usePlayerPhase } from './hooks/usePlayerPhase';
import { PlayerRoundClock } from './components/PlayerRoundClock';
import { RoundClockProvider } from './roundClock';
import { roundRevealKey } from './modeRevealKey';
import { withoutClassroomHost } from '@/components/student/live/classroomRoster';
import type { PlayerViewProps } from './types';

const PlayerView: React.FC<PlayerViewProps> = memo((props) => {
  const { username, gameCode, seriesRoundNumber, isClassroomMode, classroomGameMode } = props;
  const {
    t, dir, socket, waitingForResults, letterGrid, hasTimeLeft, roundClock, teacherPaused, onClockZero, onClockStall, gameActive, showModeReveal, showStartAnimation,
    dispatchReveal, setShowStartAnimation, pendingMessageIdRef, isGameLoading, resolvedGameLanguage, playersReady,
    showQR, setShowQR, showExitConfirm, setShowExitConfirm, handleExitRoom, confirmExitRoom, handleNameChange,
    handleAvatarChange, readyUsernames, isReady, toggleReady, readyInFlight, leaderboard, foundWords, gameMode,
    isNewPlayerRef, pendingAchievement, clearAchievement, shufflingGrid, minWordLength, comboLevel,
    comboLevelRef, lastWordTime, mappedFoundWords, totalBoardWords, tournamentData, tournamentStandings,
    showTournamentStandings, setShowTournamentStandings, handleWordSubmit, handleResetCombo, hints, earthquakeState,
    fireRoundActive, fireRoundRemaining, boardTheme, totalGameTimeRef,
  } = usePlayerPhase(props);
  const bossRound = useClassroomBossSocket(socket, gameCode);
  const boardWaiting = useBoardWaitingScreen(socket, waitingForResults); // a quiz room has no board clock
  const inRound = useMemo(
    () => (isClassroomMode ? withoutClassroomHost(leaderboard, playersReady) : { leaderboard, users: playersReady }),
    [isClassroomMode, leaderboard, playersReady]
  );

  // Show game board during countdown animation when we have letterGrid
  // This allows players to see the board while countdown is active
  // Also covers the transition period between countdown ending and gameActive being set
  const hasGameData = letterGrid && hasTimeLeft;
  const showGameView = gameActive || (hasGameData && !boardWaiting);

  // Same tree slot in every branch below, so a phase change never remounts the clock.
  const clock = (
    <PlayerRoundClock
      clock={roundClock}
      isPaused={!gameActive || teacherPaused}
      gameActive={gameActive}
      stallWatchActive={gameActive && !teacherPaused}
      waitingForResults={waitingForResults}
      onZero={onClockZero}
      onStall={onClockStall}
    />
  );
  const withClock = (node: React.ReactNode) => <>{clock}{node}</>;

  // Map game mode to display label
  const modeRevealLabel = t(roundRevealKey({ bossRound, classroomGameMode: isClassroomMode ? classroomGameMode : null, gameMode }));

  // The mode-reveal / countdown sequence always routes through the main
  // in-game-view return below, so GoRipplesAnimation (and ModeRevealOverlay)
  // mount from exactly one tree position — no unmount/remount that would
  // restart the countdown from 3.
  if (!showGameView && !boardWaiting && !showModeReveal && !showStartAnimation) {
    // Show loading indicator when server is preparing the game
    if (isGameLoading) {
      return withClock(
        <div className="h-full bg-neo-navy edu-sky:bg-edu-surface flex items-center justify-center overflow-hidden">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 text-neo-lime edu-sky:text-edu-lime-ink animate-spin" />
            <div className="text-lg font-bold text-white/70 edu-sky:text-edu-ink/70">
              {t('common.preparingGame')}
            </div>
          </div>
        </div>
      );
    }

    return withClock(
      <PlayerLobbyScreen>
      <PlayerWaitingView
          gameCode={gameCode}
          gameLanguage={resolvedGameLanguage}
          username={username}
          t={t}
          playersReady={playersReady}
          showQR={showQR}
          setShowQR={setShowQR}
          showExitConfirm={showExitConfirm}
          setShowExitConfirm={setShowExitConfirm}
          onExitRoom={handleExitRoom}
          onConfirmExit={confirmExitRoom}
          onNameChange={handleNameChange}
          onAvatarChange={handleAvatarChange}
          readyUsernames={readyUsernames}
          isReady={isReady}
          onToggleReady={toggleReady}
          readyInFlight={readyInFlight}
          isClassroomMode={isClassroomMode}
          classroomGameMode={classroomGameMode}
        />
      </PlayerLobbyScreen>
    );
  }

  // Waiting for results — brief transition until scores arrive (no validation modal)
  if (boardWaiting) {
    const playerEntry = leaderboard.find(p => p.username === username);
    const playerScore = playerEntry?.score ?? 0;
    const validWords = foundWords.filter(w => w.validated !== false);

    return withClock(<ResultsPendingPanel score={playerScore} words={validWords.length} t={t} />);
  }

  return withClock(
    <>
      {showModeReveal && (
        <ModeRevealOverlay
          modeLabel={modeRevealLabel}
          seriesRoundNumber={seriesRoundNumber}
          t={t}
          onIntroDismiss={() => dispatchReveal({ type: 'endReveal' })}
        />
      )}
      {showStartAnimation && (
        <MpCountdown>
        <GoRipplesAnimation
          onComplete={() => {
            setShowStartAnimation(false);
            const id = pendingMessageIdRef.current ?? consumeStashedMessageId('PLAYER');
            pendingMessageIdRef.current = null;
            if (socket) sendCountdownComplete(socket, id, 'PLAYER');
          }}
          t={t}
          players={playersReady}
          classroom={isClassroomMode ? { mode: classroomGameMode ?? null } : null}
        />
        </MpCountdown>
      )}
      {/* First-time achievement celebrations for new players */}
      {isNewPlayerRef.current && (
        <FirstTimeAchievement
          achievementType={pendingAchievement}
          onDismiss={clearAchievement}
          position="top"
        />
      )}

      <MpRoundScreen>
      <RoundClockProvider value={roundClock.store}>
      <PlayerInGameView
        classroom={isClassroomMode}
        username={username}
        gameCode={gameCode}
        t={t}
        dir={dir}
        socket={socket}
        letterGrid={letterGrid}
        shufflingGrid={shufflingGrid}
        gameActive={gameActive}
        showStartAnimation={showModeReveal || showStartAnimation}
        gameLanguage={resolvedGameLanguage}
        minWordLength={minWordLength}
        comboLevel={comboLevel}
        comboLevelRef={comboLevelRef}
        lastWordTime={lastWordTime}
        foundWords={mappedFoundWords}
        leaderboard={inRound.leaderboard}
        rosterUsers={inRound.users}
        totalBoardWords={totalBoardWords}
        tournamentData={tournamentData}
        tournamentStandings={tournamentStandings}
        showTournamentStandings={showTournamentStandings}
        setShowTournamentStandings={setShowTournamentStandings}
        showExitConfirm={showExitConfirm}
        setShowExitConfirm={setShowExitConfirm}
        onExitRoom={handleExitRoom}
        onConfirmExit={confirmExitRoom}
        onWordSubmit={handleWordSubmit}
        onResetCombo={handleResetCombo}
        hints={hints}
        earthquakeState={earthquakeState}
        fireRoundActive={fireRoundActive}
        fireRoundRemaining={fireRoundRemaining}
        boardTheme={boardTheme}
        totalTime={totalGameTimeRef.current}
      />
      </RoundClockProvider>
      </MpRoundScreen>
    </>
  );
});

PlayerView.displayName = 'PlayerView';

export default PlayerView;
