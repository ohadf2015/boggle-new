'use client';

import { requestQuestCheck } from '@/lib/quests/questCheck';
import { PageLoader } from '@/components/ui/PageLoader';
import { SinglePlayerChunkFallback } from './SinglePlayerChunkFallback';
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import nextDynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import AutoHideHeader from '@/components/AutoHideHeader';
import { FeatureErrorBoundary } from '@/components/ErrorBoundaries';
import { PullToRefreshIndicator } from '@/components/ui/PullToRefreshIndicator';
import { getHighScore } from './highScoreManager';
import { recordGameResult } from '@/utils/playerStats';
import { useGameMusic, type GamePhase } from '@/hooks/useGameMusic';
import { useMusic } from '@/contexts/MusicContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useFeatureUnlockNotifications } from '@/hooks/useFeatureUnlockNotifications';
import { incrementTrainingGames } from '@/utils/playerProgressStorage';
import { markBotsGamePlayed } from '@/utils/onboardingStorage';
import { awardCreatorCoins } from '@/utils/creatorRewards';
import type { DifficultyLevel, Language, LetterGrid } from '@/shared/types/game';
import { getCurrentSeasonDynamic } from '@/lib/seasons';
import { useHideNavigation } from '@/contexts/NavigationContext';
import { suspendInGameOverlayQuietZone } from '@/lib/overlayQuietZone';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkState } from '@/hooks/useNetworkState';
import { useOfflineModeFlag } from '@/hooks/useOfflineModeFlag';
import { getOfflineStore } from '@/lib/offline';
import { enqueueScore } from '@/lib/offline/scoreQueue';
import { safeRandomUUID } from '@/lib/safeRandomUUID';
import { useAchievementQueue } from '@/components/achievements';
import { useSinglePlayerConfig } from './useSinglePlayerConfig';
import { usePracticeFlag } from '@/hooks/usePracticeFlag';
import PracticeBadge from '@/components/practice/PracticeBadge';
import SessionRevealHost from '@/components/avatar/reveal/SessionRevealHost';
import { useRevealHost } from '@/lib/levelUp/useRevealHost';
import { levelUpFromRecordGame, publishLevelUp } from '@/lib/avatar/revealTrigger';
import { useRetireSpLcpShell } from './retireSpLcpShell';
import type { ResultsXp } from '@/components/progression/NextUnlockTeaser';
import { guestXpEstimate, xpFromResponse } from '@/components/progression/resultsXp';

// Off the LCP-critical path (phase 'playing' renders SinglePlayerGame only) —
// deferred so results/tutorial JS (framer-motion, ads, confetti) doesn't block first paint.
// A loader, not nothing: without one the round ended on a blank navy screen
// until the results chunk arrived (seconds on a slow phone).
const ResultsLoading = () => <div className="flex min-h-[60vh] items-center justify-center"><PageLoader size="lg" /></div>;
const SinglePlayerResults = nextDynamic(() => import('./SinglePlayerResults'), { ssr: false, loading: ResultsLoading });
const PracticeResults = nextDynamic(() => import('./results/PracticeResults'), { ssr: false, loading: ResultsLoading });
const PreGameTutorial = nextDynamic(() => import('./PreGameTutorial'), { ssr: false });
const SinglePlayerGame = nextDynamic(() => import('./SinglePlayerGame'), {
  ssr: false,
  // Navy only. PageLoader's happy mascot is winner.webp at 112x112 — an
  // equal-area client img that stole LCP from the preloaded shell in r7.
  loading: SinglePlayerChunkFallback,
});

export type SinglePlayerMode = 'solo-bots' | 'practice' | 'challenge';
export type SinglePlayerPhase = 'pre-game' | 'playing' | 'results';

export interface BotOpponent {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  wordsFound: string[];
}

export interface SinglePlayerGameState {
  mode: SinglePlayerMode;
  difficulty: DifficultyLevel;
  language: Language;
  grid: LetterGrid | null;
  timerSeconds: number;
  bots: BotOpponent[];
  minWordLength: number; // Classic floor: 3 (2 in Japanese)
  /** First round: find one real word, then the 60s clock. No bots, no start gate. */
  coach?: boolean;
  /**
   * Seconds the coach may hold the clock. 0 = clock runs immediately.
   * Undefined keeps the historical "hold until the first word" behavior
   * (single-player bare entry). Quick Play passes 0: a frozen 0:45 reads as
   * a broken game and first-timers leave before the hint used to appear.
   */
  coachHoldCapSec?: number;
  /** Search/SEO lander: skip the lesson, clock runs, one inline hint. */
  shortCoach?: boolean;
  /** The Earthquake game: the round always shakes, first game included. */
  earthquake?: boolean;
}

export interface PlayerWordData {
  word: string;
  score: number;
  timestamp: number;
  timeSinceStart: number;
  isValid: boolean;
  comboBonus?: number;
  fireRoundBonus?: number; // Extra points from 2x fire round multiplier
}

export interface SinglePlayerAchievement {
  key: string;
  icon: string;
}

export interface SinglePlayerResultsData {
  playerScore: number;
  playerWords: string[];
  playerWordData: PlayerWordData[]; // Word data with timing for insights
  gameDuration: number; // Game duration in seconds for pace calculation
  botScores: Array<{ name: string; score: number; words: string[] }>;
  grid: LetterGrid;
  allPossibleWords: string[];
  isNewHighScore: boolean;
  previousHighScore?: number | null; // For showing improvement
  isNewAllTimeBest?: boolean; // For extra celebration
  achievements?: SinglePlayerAchievement[]; // Achievements earned (not saved to profile)
  botWordsForValidation?: string[]; // Bot words to show in validation modal
  gameSessionId?: string; // Unique session ID for vote tracking
  language?: Language; // Game language
  maxCombo?: number; // Highest combo reached in this game
  /** Missions cleared this round. Absent on older results payloads. */
  missionsCompleted?: number;
  missionBonusPts?: number;
}

/**
 * SinglePlayerView - Main orchestrator for single player modes
 * Handles state transitions between lobby, playing, and results phases
 */
const SinglePlayerView: React.FC = () => {
  const { t } = useLanguage();
  // View-wide: the record-game response can land before the results screen mounts SessionRevealHost.
  useRevealHost();
  const searchParams = useSearchParams();
  const isPractice = usePracticeFlag();
  const { stopMusic } = useMusic();
  // useGameMusic fades BOSSA in for the results phase but never stops it —
  // leaving /singleplayer (browser back, header nav) left the bed looping on
  // the hub and every page after (same class as the Word Hunt fix in
  // DailyChallenge, 7e3947017b).
  useEffect(() => () => stopMusic(500), [stopMusic]);

  const {
    phase, setPhase,
    gameState, setGameState,
    boardCode,
    handleTutorialComplete,
    handlePlayAgain,
    handleQuickRematch,
    handleBackToLobby,
    handleStartPreset,
    pendingMpRedirect,
  } = useSinglePlayerConfig({ searchParams });

  const setIsInGame = useHideNavigation();
  const { user, isAuthenticated } = useAuth();
  const { online } = useNetworkState();
  const offlineFlag = useOfflineModeFlag();
  const { queueAchievement } = useAchievementQueue();
  const [resultsData, setResultsData] = useState<SinglePlayerResultsData | null>(null);
  const [resultsXp, setResultsXp] = useState<ResultsXp | null>(null);
  const [sessionId] = useState(() => `sp_${safeRandomUUID()}`);

  // Show feature unlock notifications when user reaches milestones
  useFeatureUnlockNotifications();

  // Hide bottom navigation during gameplay and pre-game tutorial. The cleanup
  // lives in the SAME effect: with a separate "on unmount" effect guarded by
  // refs, a StrictMode/remount cycle ended on the cleanup's `false` and drew the
  // bottom nav over the board. setIsInGame is a state setter, so repeats are free.
  useEffect(() => {
    setIsInGame(phase === 'pre-game' || phase === 'playing' || phase === 'results');
    return () => setIsInGame(false);
  }, [phase, setIsInGame]);

  // Hide layout LCP shell (#sp-lcp-paint z-70) once results/tutorial mount.
  // Playing keeps it: SinglePlayerGame's matching z-70 box is the cover.
  useRetireSpLcpShell(phase);

  // Results keeps isInGame (nav hidden, screen-fit-locked) but must not hold
  // the overlay quiet zone forever — SP landers never leave this route, so
  // the cookie bar would never appear. Playing stays a live board.
  useEffect(() => {
    if (phase !== 'results') return undefined;
    return suspendInGameOverlayQuietZone();
  }, [phase]);

  // Map SinglePlayerPhase to GamePhase for the music hook
  const musicPhase: GamePhase = (phase === 'playing' || phase === 'pre-game') ? 'waiting' : phase;

  useGameMusic({
    phase: musicPhase,
    enabled: phase !== 'playing',
  });

  // Pull-to-refresh - disabled during gameplay
  const { pullToRefreshHandlers, pullState } = usePullToRefresh({
    onRefresh: async () => { window.location.reload(); },
    threshold: 60,
    enabled: phase !== 'playing',
  });

  // The `?returnTo=daily` post-results redirect was removed 2026-08-30 — nothing
  // in the codebase ever constructed that URL, so this branch was unreachable.

  // Get current high score for challenge mode
  // phase is a dep so a record set last round is the one the next round races.
  const currentHighScore = useMemo(() => {
    if (gameState.mode !== 'challenge') return null;
    return getHighScore(gameState.difficulty, gameState.timerSeconds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.mode, gameState.difficulty, gameState.timerSeconds, phase]);

  const handleGameEnd = useCallback((results: SinglePlayerResultsData) => {
    incrementTrainingGames();
    setResultsXp(isAuthenticated ? null : guestXpEstimate(results.playerScore, results.achievements?.length || 0));

    // Flip returning-player flag so next /singleplayer?autoStart=bots entry
    // routes to Quick Play instead of replaying the FTUE bots flow.
    if (gameState.mode === 'solo-bots') {
      markBotsGamePlayed();
    }

    const longestWord = (results.playerWords || []).reduce(
      (longest, word) => word.length > (longest?.length || 0) ? word : longest,
      ''
    );

    const validWords = results.playerWordData?.filter(w => w.isValid) || [];
    const totalAttempts = results.playerWordData?.length || 0;
    const accuracy = totalAttempts > 0 ? Math.round((validWords.length / totalAttempts) * 100) : 0;
    const avgWordLength = validWords.length > 0
      ? validWords.reduce((sum, w) => sum + w.word.length, 0) / validWords.length
      : 0;
    const totalComboBonus = validWords.reduce((sum, w) => sum + (w.comboBonus || 0), 0);
    const totalFireRoundBonus = validWords.reduce((sum, w) => sum + (w.fireRoundBonus || 0), 0);

    const highScoreResult = recordGameResult({
      mode: gameState.mode,
      score: results.playerScore,
      wordCount: (results.playerWords || []).length,
      longestWord,
      difficulty: gameState.difficulty,
      durationSeconds: gameState.timerSeconds,
      accuracy,
      comboBonus: totalComboBonus,
      fireRoundBonus: totalFireRoundBonus,
      averageWordLength: avgWordLength,
      achievementCount: results.achievements?.length || 0,
    });

    results.isNewHighScore = highScoreResult.isNewHighScore;
    results.previousHighScore = highScoreResult.previousBest;
    results.isNewAllTimeBest = highScoreResult.isNewAllTimeBest;

    // Practice mode: skip all reward writes (XP, leaderboard, creator coins, achievements)
    if (isPractice) {
      setResultsData(results);
      setPhase('results');
      return;
    }

    // Sync stats + XP to Supabase for authenticated users.
    // Offline + flag on: enqueue for /api/scores/sync. Achievement/quest
    // toasts won't fire offline; the sync.adjusted toast reconciles on
    // reconnect. localStorage stats (recordGameResult above) already saved.
    if (isAuthenticated && user?.id) {
      const recordPayload = {
        score: results.playerScore,
        wordCount: (results.playerWords || []).length,
        words: (results.playerWords || []).map((w: { word?: string } | string) =>
          typeof w === 'string' ? w : (w.word ?? '')
        ).filter((w: string) => w),
        language: gameState.language,
        longestWord,
        timePlayed: results.gameDuration,
        achievementCount: results.achievements?.length || 0,
        mode: gameState.mode,
        maxCombo: results.maxCombo ?? 0,
        longWordsFound: (results.playerWords || []).filter(w => w.length >= 6).length,
      };

      if (offlineFlag && !online) {
        void (async () => {
          const store = await getOfflineStore();
          await enqueueScore(store, 'sp', recordPayload);
        })().catch(err => console.warn('[SP] offline enqueue failed', err));
      } else {
        fetch('/api/stats/record-game', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(recordPayload),
        })
          .then(r => r.json())
          .then(data => {
            setResultsXp(xpFromResponse(data));
            // Level-up → avatar unlock reveal (in memory; SessionRevealHost shows it).
            publishLevelUp(levelUpFromRecordGame(data), 'single');
            if (Array.isArray(data.lifetimeAchievements)) {
              for (const achievement of data.lifetimeAchievements) {
                if (achievement?.key) queueAchievement(achievement);
              }
            }
            requestQuestCheck();
          })
          .catch(() => { /* non-critical — localStorage is the fallback */ });
      }
    }

    if (boardCode) {
      awardCreatorCoins('BOARD_PLAYED', { boardCode });
      fetch(`/api/ugc/boards/${boardCode}/play`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: results.playerScore, words_found: (results.playerWords || []).length }),
      }).catch(() => { /* non-critical */ });
    }

    setResultsData(results);
    setPhase('results');
}, [gameState.mode, gameState.difficulty, gameState.timerSeconds, gameState.language, boardCode, setPhase, isAuthenticated, user?.id, queueAchievement, isPractice, online, offlineFlag]);

  // Subtle seasonal ambience behind the board during play — atmosphere only,
  // sits below the grid (relative children) and never touches tile readability.
  const seasonSkin = useMemo(() => getCurrentSeasonDynamic().gridSkinClass, []);

  return (
    <div
      data-phase={phase}
      className={`flex flex-col bg-neo-navy dark:from-neo-navy dark:via-neo-navy-light dark:to-neo-navy relative ${phase === 'playing' ? `h-full overflow-hidden ${seasonSkin}` : 'min-h-full'}`}
      {...pullToRefreshHandlers}
    >
      {phase === 'results' && (
        <PullToRefreshIndicator
          pullDistance={pullState.pullDistance}
          isRefreshing={pullState.isRefreshing}
          threshold={60}
        />
      )}

      <AutoHideHeader />

      {phase === 'pre-game' && (
        <PreGameTutorial onComplete={handleTutorialComplete} sessionId={sessionId} />
      )}

      <div className={`w-full px-2 sm:px-3 lg:px-4 landscape-content overflow-x-hidden ${phase === 'playing' ? 'flex-1 min-h-0 flex flex-col' : ''}`}>
        {phase === 'playing' && isPractice && (
          <div className="absolute top-3 right-3 z-30 pointer-events-none">
            <PracticeBadge />
          </div>
        )}
        {phase === 'playing' && pendingMpRedirect && (
          <SinglePlayerChunkFallback />
        )}
        {phase === 'playing' && !pendingMpRedirect && (
          <SinglePlayerGame
            settings={gameState}
            targetHighScore={currentHighScore?.score || null}
            onGameEnd={handleGameEnd}
            onQuit={handleBackToLobby}
          />
        )}

        {phase === 'results' && resultsData && resultsData.playerWordData && (
          <>
            {gameState.mode === 'practice' ? (
              <PracticeResults
                // Stable fallback — a Date.now() key is recomputed on every
                // render, remounting the results view mid-animation. The results
                // phase already unmounts between games, so a constant is enough.
                key={resultsData.gameSessionId || 'results'}
                results={resultsData}
                onPlayAgain={handlePlayAgain}
                onBackToLobby={handleBackToLobby}
              />
            ) : (
              <SinglePlayerResults
                // Stable fallback — a Date.now() key is recomputed on every
                // render, remounting the results view mid-animation. The results
                // phase already unmounts between games, so a constant is enough.
                key={resultsData.gameSessionId || 'results'}
                results={resultsData}
                xp={resultsXp}
                mode={gameState.mode}
                difficulty={gameState.difficulty}
                onPlayAgain={handlePlayAgain}
                onQuickRematch={handleQuickRematch}
                onBackToLobby={handleBackToLobby}
                onStartPreset={handleStartPreset}
                earthquake={gameState.earthquake}
              />
            )}
            <SessionRevealHost />
          </>
        )}
      </div>
    </div>
  );
};

function SinglePlayerViewWithErrorBoundary() {
  return (
    <FeatureErrorBoundary featureName="Single Player" showHomeButton={true}>
      <SinglePlayerView />
    </FeatureErrorBoundary>
  );
}

export default SinglePlayerViewWithErrorBoundary;
