'use client';

/** Daily Word Hunt results: data, share and submission wiring around the shared scoreboard layout. */

import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import GameFeedback from '@/components/feedback/GameFeedback';
import dynamic from 'next/dynamic';
import { ArrowLeft } from 'lucide-react';
import { CoinSpendAnimation } from '@/components/animations/CoinSpendAnimation';
import { Button } from '@/components/ui/button';
import { useCrazyGames } from '@/components/CrazyGamesSDK';

const CrazyGamesBanner = dynamic(() => import('@/components/CrazyGamesBanner'), { ssr: false });
import ResultsBannerSlot from '@/components/ads/ResultsBannerSlot';
import {
  getGuestFingerprint,
  getGuestDailyPlayer,
  findRarestWord,
  type GuestDailyPlayer,
} from '@/utils/dailyChallenge';
import { trackGrowthEvent } from '@/utils/growthTracking';
import CustomPuzzleCreator from '@/components/custom-puzzle/CustomPuzzleCreator';
import { useAuth } from '@/contexts/AuthContext';
import { bridgedDay } from '@/components/streak/freezeSavedOnce';
import { StreakSavedToast } from '@/components/streak/StreakSavedToast';
import { fetchGeolocation } from '@/contexts/auth/authUtils';
import { useLanguage } from '@/contexts/LanguageContext';
import { WordHuntResultsContent } from './WordHuntResultsContent';
import { usePracticeFlag } from '@/hooks/usePracticeFlag';
import PracticeChainCta from '@/components/practice/PracticeChainCta';
import { DailyRevealProvider } from './results/reveal/DailyRevealContext';

// Import from results module
import {
  type WordHuntStats,
  type DailyWordHuntResultsProps,
  useShareHandlers,
  useResultSubmission,
  useCoinActions,
  useSpendAnimation,
  useStreakFreezeStatus,
  SharePanel,
} from './results';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const DailyWordHuntResults: React.FC<DailyWordHuntResultsProps> = ({
  result,
  puzzleNumber,
  puzzleDate,
  language,
  countdown,
  isNewCompletion,
  onBack,
  onRetry,
  retryable,
  onGameLanguageChange,
}) => {
  const { t, language: uiLanguage } = useLanguage();
  const isPractice = usePracticeFlag();
  const { user, profile, isAuthenticated } = useAuth();

  const { submitLeaderboardScore } = useCrazyGames();

  // Leaderboard on mount (the interstitial runs before this screen, in DailyChallenge)
  useEffect(() => {
    if (result.efficiencyScore != null && result.efficiencyScore > 0) {
      submitLeaderboardScore(result.efficiencyScore);
    }
    trackGrowthEvent('results_viewed', { mode: 'word-hunt', score: result.efficiencyScore ?? 0 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Local state
  const [guestFingerprint, setGuestFingerprint] = useState<string | null>(null);
  const [guestPlayer, setGuestPlayer] = useState<GuestDailyPlayer | null>(null);
  const [stats, setStats] = useState<WordHuntStats | null>(null);
  const [freezeSaved, setFreezeSaved] = useState<{ date: string; freezesRemaining: number } | null>(null);
  const [leaderboardKey, setLeaderboardKey] = useState(0);
  const [_countryCode, setCountryCode] = useState<string | null>(null);
  const [countryCodeReady, setCountryCodeReady] = useState(false);
  const [showCreatePuzzle, setShowCreatePuzzle] = useState(false);
  const spendAnimation = useSpendAnimation();
  const { freezesAvailable, isStreakProtected } = useStreakFreezeStatus(isAuthenticated);
  const streakSavedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (streakSavedTimer.current) clearTimeout(streakSavedTimer.current); }, []);

  const rarestWord = result.wordsDiscovered ? findRarestWord(result.wordsDiscovered, language) : null;

  const survivalBonusTime = useMemo(() => {
    if (!result.wordsDiscovered || result.wordsDiscovered.length === 0) return 0;
    return result.wordsDiscovered.reduce((total, word) => total + (word.lifeGained || 0), 0);
  }, [result.wordsDiscovered]);


  const displayName = isAuthenticated && profile
    ? profile.display_name || profile.username || t('common.player')
    : guestPlayer?.displayName || t('common.player');
  const avatarEmoji = isAuthenticated && profile
    ? profile.avatar_emoji || '🎯'
    : guestPlayer?.avatarEmoji || '🎯';

  // Use extracted hooks
  const shareHandlers = useShareHandlers({
    result,
    puzzleNumber,
    puzzleDate,
    language,
    displayName,
    avatarEmoji,
    stats,
    isAuthenticated,
    profile,
    guestPlayer,
    t,
  });

  const coinActions = useCoinActions({
    puzzleDate,
    puzzleNumber,
    language,
    isNewCompletion,
    solved: result.solved,
    efficiencyScore: result.efficiencyScore || 0,
    streakDays: result.streakDays || 0,
    userId: user?.id,
    onRetry,
  });

  // Fetch stats callback
  const fetchStats = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (isAuthenticated && profile) params.append('playerId', profile.id);
      else if (guestFingerprint) params.append('guestFingerprint', guestFingerprint);
      const response = await fetch(`/api/daily-challenge/word-hunt/stats/${puzzleDate}/${language}?${params.toString()}`);
      if (response.ok) setStats(await response.json());
    } catch (err) {
      console.error('Failed to fetch Word Hunt stats:', err);
    }
  }, [puzzleDate, language, isAuthenticated, profile, guestFingerprint]);

  // Use result submission hook (BUG-004: pass t for error toast translations)
  useResultSubmission({
    result,
    puzzleNumber,
    puzzleDate,
    language,
    isNewCompletion,
    guestFingerprint,
    isAuthenticated,
    profile,
    guestPlayer,
    countryCodeReady,
    onSubmitSuccess: () => {
      setLeaderboardKey(prev => prev + 1);
      fetchStats();
    },
    onFreezeBridged: ({ freezesRemaining }) => {
      // Let the hero's entrance settle, then reveal the save.
      if (streakSavedTimer.current) clearTimeout(streakSavedTimer.current);
      streakSavedTimer.current = setTimeout(() => {
        setFreezeSaved({ date: bridgedDay(), freezesRemaining: freezesRemaining ?? 0 });
      }, 1800);
    },
    extraTries: result.extraTries,
    t,
  });

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // Get guest fingerprint and player info
  useEffect(() => {
    getGuestFingerprint().then(setGuestFingerprint);
    if (!isAuthenticated) {
      getGuestDailyPlayer().then(setGuestPlayer);
    }
  }, [isAuthenticated]);

  // Fetch country code
  useEffect(() => {
    if (isAuthenticated && profile?.country_code) {
      setCountryCode(profile.country_code);
      setCountryCodeReady(true);
      return;
    }
    fetchGeolocation()
      .then((geo) => { setCountryCode(geo.countryCode || null); setCountryCodeReady(true); })
      .catch(() => setCountryCodeReady(true));
    const timeout = setTimeout(() => setCountryCodeReady(true), 2000);
    return () => clearTimeout(timeout);
  }, [isAuthenticated, profile?.country_code]);

  // Fetch stats on mount (for non-new completions)
  useEffect(() => {
    if (!isNewCompletion) {
      fetchStats();
    }
  }, [isNewCompletion, fetchStats]);

  // Results content props for extracted component
  const resultsContentProps = {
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
    onRetryFree: onRetry,
    retryable,
    isAuthenticated,
    leaderboardKey,
    profile,
    guestFingerprint,
    guestName: guestPlayer?.displayName,
    onGuestRenamed: (name: string) => {
      setGuestPlayer(prev => (prev ? { ...prev, displayName: name } : prev));
      setLeaderboardKey(prev => prev + 1);
    },
    onGameLanguageChange,
    onShowCreatePuzzle: () => setShowCreatePuzzle(true),
    onSpendStart: spendAnimation.start,
    freezesAvailable,
    isStreakProtected,
    t,
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <DailyRevealProvider celebrate={!!isNewCompletion}>
    <div key="word-hunt-results" className="flex-1 flex flex-col min-h-0 overflow-hidden bg-neo-navy">
      <div className="shrink-0 px-3 py-2 border-b-2 border-neo-black bg-neo-navy">
        <div className="max-w-md mx-auto lg:max-w-5xl xl:max-w-6xl">
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={onBack} className="text-neo-white/60 hover:text-neo-white -ms-2 py-1">
              <ArrowLeft className="w-4 h-4 me-1 rtl:rotate-180" />
              {t('common.back')}
            </Button>
          </div>
        </div>
      </div>

      {/* The global nav + AdMob band is already reserved by the body's has-global-bottom-nav padding. */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollable-area pb-6">
        {isPractice && (
          <div className="max-w-md mx-auto px-4 pt-3">
            <PracticeChainCta currentMode="wordHunt" />
          </div>
        )}
        <div className="pt-3">
          <WordHuntResultsContent {...resultsContentProps} />
        </div>
        {/* End-of-game sentiment (game_feedback, surface=word_hunt) — fresh
            completion only; shared throttle keeps it rare across surfaces. */}
        <div className="mt-4 max-w-md mx-auto">
          <GameFeedback
            surface="word_hunt"
            eligible={isNewCompletion}
            gameMode="word-hunt"
            language={uiLanguage}
            throttleKey={String(puzzleNumber)}
          />
        </div>

        {/* Inline banner ad — CrazyGamesBanner covers web iframe; ResultsBannerSlot covers native AdMob. */}
        <div className="hidden md:flex justify-center py-2">
          <CrazyGamesBanner size="728x90" />
        </div>
        <div className="flex justify-center py-2 md:hidden">
          <CrazyGamesBanner size="320x50" />
        </div>
        <ResultsBannerSlot placement="word-hunt-complete" className="px-4" />
      </div>

      {/* Share Panel Modal */}
      <SharePanel
        isOpen={shareHandlers.showSharePanel}
        onClose={() => shareHandlers.setShowSharePanel(false)}
        copied={shareHandlers.copied}
        onCopy={shareHandlers.handleCopy}
        onWhatsApp={shareHandlers.handleWhatsApp}
        onTwitter={shareHandlers.handleTwitter}
        onTelegram={shareHandlers.handleTelegram}
        onLinkedIn={shareHandlers.handleLinkedIn}
        onFacebook={shareHandlers.handleFacebook}
        onEmail={shareHandlers.handleEmail}
        onSMS={shareHandlers.handleSMS}
        onDownloadImage={shareHandlers.handleDownloadShareImage}
        isGeneratingImage={shareHandlers.isGeneratingImage}
        ogImageUrl={shareHandlers.ogImageUrl}
        t={t}
      />

      <StreakSavedToast saved={freezeSaved} />

      {/* Custom Puzzle Creator Modal */}
      <CustomPuzzleCreator
        isOpen={showCreatePuzzle}
        onClose={() => setShowCreatePuzzle(false)}
        language={language}
      />

      {/* Spend animation portal */}
      {typeof document !== 'undefined' && spendAnimation.isVisible && createPortal(
        <CoinSpendAnimation
          trigger={spendAnimation.isVisible}
          position={spendAnimation.position}
          amount={spendAnimation.amount}
          onComplete={spendAnimation.hide}
        />,
        document.body
      )}
    </div>
    </DailyRevealProvider>
  );
};

export default DailyWordHuntResults;
