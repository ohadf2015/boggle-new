'use client';

/** Word Hunt's daily results, in the shared scoreboard layout (hero, next step, hook, board, folds). */

import HolidayDailyResults from './holiday/HolidayDailyResults';
import React, { useEffect, useMemo } from 'react';
import { BarChart3, BookOpen, RotateCcw, Sparkles } from 'lucide-react';
import { useIsGuest } from '@/hooks/useIsGuest';
import TabbedDailyLeaderboard from './TabbedDailyLeaderboard';
import DailyInsightStack from './DailyInsightStack';
import WordHuntTipBadge from '@/components/results/WordHuntTipBadge';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { NextQuestCta } from './results/NextQuestCta';
import { WordHuntResultsHero } from './results/WordHuntResultsHero';
import { WordHuntAnswerReveal } from './results/WordHuntAnswerReveal';
import { GuestNameEditor } from './results/GuestNameEditor';
import { useExperiment } from '@/hooks/useExperiment';
import { getPastWordHuntPerformance, setPendingDailyResult } from '@/utils/dailyChallenge';
import { DailyScoreboard, type ScoreboardFold } from './results/DailyScoreboard';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import { DailyRivalsBlock } from './results/DailyRivalsBlock';
import { DailyResultsHook } from './results/DailyResultsHook';
import { AttemptHistory } from './results/AttemptHistory';
import { StatsSection } from './results/StatsSection';
import type { WordHuntResult } from '@/utils/dailyChallenge/types';
import type { Language } from '@/shared/types/game';
import {
  ResultDisplay,
  PerformanceSection,
  RankBadge,
  StatsBlurb,
  PastPerformanceCompare,
  DailyWordHuntFacts,
  ShareSection,
  StreakFreezeIndicator,
  type WordHuntStats,
  type CoinReward,
} from './results';

export interface WordHuntResultsContentProps {
  result: WordHuntResult;
  puzzleNumber: number;
  puzzleDate: string;
  language: Language;
  countdown: string;
  isNewCompletion?: boolean;
  survivalBonusTime: number;
  rarestWord: { word: string; rarity: number; emoji: string; label: string } | null;
  stats: WordHuntStats | null;
  shareHandlers: {
    handleNativeShare: () => void;
    handleChallengeShare: () => void;
    handleWhatsApp: () => void;
    handleTwitter: () => void;
    handleTelegram: () => void;
    handleLinkedIn: () => void;
    handleFacebook: () => void;
    handleEmail: () => void;
    handleSMS: () => void;
    handleCopy: () => void;
    handleDownloadShareImage: () => void;
    copied: boolean;
    isGeneratingImage: boolean;
    showSharePanel: boolean;
    setShowSharePanel: (show: boolean) => void;
    ogImageUrl: string | null;
    challengeUrl?: string;
  };
  coinActions: {
    coinReward: CoinReward | null;
    handleRetryChallenge: () => void;
    canAffordRetry: boolean;
    canAffordReveal: boolean;
    retryCost: number;
    currentCoins: number;
    targetWordRevealed: boolean;
    revealCost: number;
    handleRevealTargetWord: () => void;
    handleRevealTargetWordViaAd: () => void;
  };
  /** Native ad-gated retry callback — runs the underlying retry without spending coins. */
  onRetryFree?: () => void | Promise<void>;
  retryable?: boolean;
  isAuthenticated: boolean;
  leaderboardKey: number;
  profile: { id: string } | null;
  guestFingerprint: string | null;
  guestName?: string;
  onGuestRenamed?: (name: string) => void;
  onGameLanguageChange?: (lang: Language) => void;
  onShowCreatePuzzle: () => void;
  onSpendStart: (position: { x: number; y: number }, amount: number) => void;
  freezesAvailable?: number;
  isStreakProtected?: boolean;
  t: (path: string, fallbackOrParams?: string | Record<string, string | number>, paramsWhenFallback?: Record<string, string | number>) => string;
}

export const WordHuntResultsContent: React.FC<WordHuntResultsContentProps> = ({
  result,
  puzzleNumber,
  puzzleDate,
  language,
  countdown,
  isNewCompletion,
  survivalBonusTime,
  rarestWord,
  stats,
  shareHandlers,
  coinActions,
  onRetryFree,
  retryable,
  isAuthenticated,
  leaderboardKey,
  profile,
  guestFingerprint,
  guestName,
  onGuestRenamed,
  onSpendStart,
  freezesAvailable = 0,
  isStreakProtected = false,
  t,
}) => {
  // Resolution-aware: gating on the `isAuthenticated` prop alone would flash guest-only UI
  // at a logged-in player on first paint (rules/60 Class 1).
  const isGuest = useIsGuest(isAuthenticated);

  // A/B: hide the dead "Tap a player to see their path" hint that causes rage clicks.
  const { variant: hintVariant, trackExposure: trackHintExposure } =
    useExperiment('exp-wordhunt-hint-v1');
  useEffect(() => {
    trackHintExposure();
    trackGrowthEvent('wordhunt_results_loaded', {
      solved: result.solved,
      hint_variant: hintVariant,
      language,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackHintExposure]);

  const pastPerformance = useMemo(
    () => getPastWordHuntPerformance(language, puzzleDate),
    [language, puzzleDate],
  );

  const shareProps = {
    solved: result.solved,
    onShare: shareHandlers.handleNativeShare,
    onRetry: coinActions.handleRetryChallenge,
    onRetryFree,
    retryable,
    canAffordRetry: coinActions.canAffordRetry,
    retryCost: coinActions.retryCost,
    currentCoins: coinActions.currentCoins,
    onSpendStart,
    t,
  };

  const hero = (
    <WordHuntResultsHero
      result={result}
      puzzleNumber={puzzleNumber}
      celebrate={!!isNewCompletion}
      rank={{ position: stats?.yourStats?.rank ?? null, total: stats?.totalPlayers }}
      t={t}
    >
      <ShareSection show="share" {...shareProps} />
    </WordHuntResultsHero>
  );

  const primary = (
    <NextQuestCta
      justFinished="word-hunt"
      currentLanguage={language}
      source={isGuest ? 'word_hunt_results_guest' : 'word_hunt_results'}
      onAllClearShare={shareHandlers.handleChallengeShare ?? shareHandlers.handleNativeShare}
    />
  );

  const board = (
    <>
      {isGuest && guestName && onGuestRenamed && (
        <GuestNameEditor name={guestName} guestFingerprint={guestFingerprint} rank={stats?.yourStats?.rank} totalPlayers={stats?.totalPlayers} onRenamed={onGuestRenamed} t={t} />
      )}
      {(result.wordsDiscovered?.length ?? 0) > 0 && hintVariant !== 'hide-hint' && <p className="mb-1 text-xs text-neo-white text-center font-medium">{t('wordHunt.results.tapPlayerHint', 'Tap a player to see their path')}</p>}
      <div onClick={() => trackGrowthEvent('wordhunt_leaderboard_tap', { language, solved: result.solved })}>
        <TabbedDailyLeaderboard
          key={leaderboardKey}
          puzzleDate={puzzleDate}
          language={language}
          currentPlayerId={isAuthenticated && profile ? profile.id : null}
          currentGuestFingerprint={!isAuthenticated ? guestFingerprint : null}
          maxVisible={3}
          compact
          t={t}
          defaultTab="today"
          scope="word-hunt"
          myHuntWordsDiscovered={result.wordsDiscovered?.map(w => w.word)}
        />
      </div>
    </>
  );

  const words = result.wordsDiscovered ?? [];
  const lengths = words.map((w) => w.word.length);
  const folds: ScoreboardFold[] = [
    {
      id: 'answer',
      title: t('daily.results.answerTitle', "Today's word"),
      icon: <BookOpen className="w-4 h-4" />,
      body: (
        <div className="space-y-3">
          <HolidayDailyResults puzzleDate={puzzleDate} language={language} />
          <ResultDisplay
            solved={result.solved}
            attemptsUsed={result.attemptsUsed}
            targetWord={result.targetWord}
            streakDays={result.streakDays}
            language={language}
            countdown={countdown}
            lifeRemaining={result.lifeRemaining || 0}
            wordsDiscovered={words.length}
            currentUserId={profile?.id}
            meaning={result.meaning}
            celebrate={false}
            t={t}
          />
          {!result.solved && (
            <WordHuntAnswerReveal
              targetWord={result.targetWord}
              meaning={result.meaning}
              language={language}
              revealed={coinActions.targetWordRevealed}
              revealCost={coinActions.revealCost}
              currentCoins={coinActions.currentCoins}
              onReveal={coinActions.handleRevealTargetWord}
              onSpendStart={onSpendStart}
              t={t}
            />
          )}
        </div>
      ),
    },
    {
      id: 'retry',
      title: t('wordHunt.results.retry'),
      icon: <RotateCcw className="w-4 h-4" />,
      body: !result.solved && retryable !== false && <ShareSection show="retry" {...shareProps} />,
    },
    {
      id: 'stats',
      title: t('wordHunt.stats.title'),
      icon: <BarChart3 className="w-4 h-4" />,
      body: (
        <div className="space-y-5">
          <AttemptHistory attempts={result.attempts ?? []} attemptsUsed={result.attemptsUsed} t={t} />
          {stats && <StatsSection stats={stats} result={result} t={t} />}
        </div>
      ),
    },
    {
      id: 'recap',
      title: t('daily.results.fullRecap', 'Full recap'),
      summary: t('daily.results.fullRecapSummary', 'Your rank, your rarest word, your coins — and who you beat'),
      icon: <Sparkles className="w-4 h-4" />,
      body: (
        <div className="space-y-4">
          <PastPerformanceCompare currentScore={result.efficiencyScore ?? 0} solved={result.solved} past={pastPerformance} t={t} />
          {(freezesAvailable > 0 || isStreakProtected) && (
            <StreakFreezeIndicator freezesAvailable={freezesAvailable} isProtected={isStreakProtected} t={t} />
          )}
          {result.solved && (
            <PerformanceSection
              coinReward={coinActions.coinReward}
              coinRewardMode={isAuthenticated ? 'earned' : 'teasing'}
              survivalBonusTime={survivalBonusTime}
              rarestWord={rarestWord}
              solved={result.solved}
              efficiencyScore={result.efficiencyScore || 0}
              lifeRemaining={result.lifeRemaining || 0}
              wordsDiscovered={words.length}
              guessesUsed={result.attemptsUsed}
              extraTries={result.extraTries}
              t={t}
              language={language}
            />
          )}
          {stats && <RankBadge stats={stats} t={t} />}
          {stats && <StatsBlurb stats={stats} solved={result.solved} t={t} />}
          <div className="mx-auto max-w-xs">
            <WordHuntTipBadge stats={{
              score: result.efficiencyScore || 0,
              survived: result.solved,
              lifeRemaining: result.lifeRemaining || 0,
              discoveryWords: words.length,
              foundTarget: result.solved,
              isFirstFinder: false,
              totalPlayers: 1,
              rank: 1,
              validWordCount: words.length,
              invalidWordCount: 0,
              avgWordLength: lengths.length ? Math.round((lengths.reduce((a, b) => a + b, 0) / lengths.length) * 10) / 10 : 0,
              longestWordLength: lengths.length ? Math.max(...lengths) : 0,
              attemptsToFind: result.attemptsUsed,
              mode: 'daily',
            }} />
          </div>
          {!isGuest && <DailyInsightStack mode="word_hunt" date={puzzleDate} />}
          {stats && <DailyWordHuntFacts result={result} stats={stats} t={t} />}
        </div>
      ),
    },
  ];

  return (
    <DailyScoreboard
      testId="word-hunt-scoreboard"
      hero={hero}
      rivals={puzzleDate === getDailyChallengeDate() ? <DailyRivalsBlock justFinished="word-hunt" /> : undefined}
      primary={primary}
      hook={
        // Signup lives in the shared social block: keep this result for it to carry over (as the old signup modal did).
        <div onClickCapture={isGuest ? () => setPendingDailyResult({ result, puzzleNumber, puzzleDate, language }) : undefined}>
          <DailyResultsHook mode="word-hunt" score={result.efficiencyScore ?? 0} />
        </div>
      }
      board={board}
      folds={folds}
    />
  );
};
