'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { m } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fireConfetti } from '@/utils/confettiUtils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useInterstitialAd } from '@/hooks/useInterstitialAd';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { getChallengeUrl, generateChallengeShareMessage, type ScoreChallenge } from '@/utils/challenges';
import { shareWithFallback } from '@/utils/shareWithFallback';
import ResultsWinnerBanner from '@/components/results/ResultsWinnerBanner';
import { ChallengeBackButton } from './ChallengeBackButton';
import type { SinglePlayerResultsData } from '@/components/singleplayer/SinglePlayerView';

const CrazyGamesBanner = dynamic(() => import('@/components/CrazyGamesBanner'), { ssr: false });
import ResultsBannerSlot from '@/components/ads/ResultsBannerSlot';

/** The cube character holding a gold trophy, transparent background (replaces the knight in the cup). */
export const CHALLENGE_TROPHY_MASCOT_SRC = '/mascot/trophy-nobg.webp';

interface ChallengeResultsProps {
  results: SinglePlayerResultsData;
  challenge: ScoreChallenge;
  attemptResult: { beatCreator: boolean; scoreDifference: number } | null;
  onPlayAgain: () => void;
  onBackToHome: () => void;
}

/**
 * ChallengeResults - Shows results after completing a challenge
 * Compares player's score against the challenge creator
 */
const ChallengeResults: React.FC<ChallengeResultsProps> = ({
  results,
  challenge,
  attemptResult,
  onPlayAgain,
  onBackToHome,
}) => {
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const { showInterstitial } = useInterstitialAd();
  const { submitLeaderboardScore } = useCrazyGames();

  useEffect(() => {
    if (results.playerScore > 0) {
      submitLeaderboardScore(results.playerScore);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Shown on exit, not over the score reveal; the hook dedupes by name and a stalled ad never blocks leaving.
  const gateWithInterstitial = useCallback(async () => {
    try {
      await showInterstitial('challenge-complete');
    } catch {
      /* never block the exit */
    }
  }, [showInterstitial]);

  const handlePlayAgain = useCallback(() => {
    void gateWithInterstitial().then(onPlayAgain);
  }, [gateWithInterstitial, onPlayAgain]);

  const handleBackToHome = useCallback(() => {
    void gateWithInterstitial().then(onBackToHome);
  }, [gateWithInterstitial, onBackToHome]);

  const beatCreator = attemptResult?.beatCreator ?? results.playerScore > challenge.creatorScore;
  const scoreDiff = attemptResult?.scoreDifference ?? (results.playerScore - challenge.creatorScore);

  const [displayDiff, setDisplayDiff] = useState(0);
  useEffect(() => {
    const absDiff = Math.abs(scoreDiff);
    const duration = 1200;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      setDisplayDiff(Math.round(absDiff * Math.sqrt(progress)));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [scoreDiff]);

  // Celebration effect
  useEffect(() => {
    if (beatCreator) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        fireConfetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#FFD700', '#FFA500', '#FF6B6B', '#4ECDC4'],
        });
        fireConfetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#FFD700', '#FFA500', '#FF6B6B', '#4ECDC4'],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [beatCreator]);

  // Share challenge. Where the share sheet is unavailable, shareWithFallback copies the link instead,
  // so the link can still be copied now that Copy is no longer its own button.
  const handleShare = useCallback(async () => {
    const message = generateChallengeShareMessage(challenge, language);
    const url = getChallengeUrl(challenge.challengeCode, 'results-share');

    const result = await shareWithFallback({
      title: 'LexiClash Challenge',
      text: message,
      url,
      clipboardText: url,
    });
    if (result === 'copied') {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [challenge, language]);

  const wordCount = results.playerWords.length;
  const longest = Math.max(...results.playerWords.map(w => w.length), 0);

  return (
    <div className="flex-1 min-h-screen flex items-center justify-center bg-neo-navy p-4 overflow-y-auto scrollable-area">
      <m.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="max-w-md lg:max-w-3xl xl:max-w-4xl w-full space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-8 lg:items-start"
      >
        {/* Hero + Score Comparison */}
        <div>
          <ResultsWinnerBanner
            winner={{ username: t('common.you'), score: results.playerScore }}
            isCurrentUserWinner={beatCreator}
            variant={beatCreator ? 'ranking' : 'completion'}
            rank={beatCreator ? 1 : 2}
            totalPlayers={2}
            customMessage={beatCreator ? t('challengeResults.youWon') : t('challengeResults.soClose')}
            customAnnouncement={beatCreator
              ? t('challengeResults.youBeat', { name: challenge.creatorUsername })
              : t('challengeResults.tryAgainMsg')}
            trophyMascotSrc={CHALLENGE_TROPHY_MASCOT_SRC}
          />

          {/* One comparison: your score, VS, the creator's score */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 mt-5 px-1" data-testid="challenge-results-versus">
            <div className="text-center min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-neo-white/80 truncate">{t('challengeResults.you')}</p>
              <p className="font-neo-display text-[42px] font-bold leading-none mt-0.5 text-neo-cyan">{results.playerScore}</p>
            </div>
            <div className="flex items-center justify-center mb-1.5">
              <span className="w-9 h-9 rounded-full bg-neo-yellow text-neo-black border-3 border-neo-black flex items-center justify-center font-black text-xs">VS</span>
            </div>
            <div className="text-center min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-neo-white/80 truncate">{challenge.creatorUsername}</p>
              <p className="font-neo-display text-[42px] font-bold leading-none mt-0.5 text-neo-yellow">{challenge.creatorScore}</p>
            </div>
          </div>

          {/* One quiet stats line */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            data-testid="challenge-results-stats"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 mt-3.5 mb-1 text-[13px] font-bold text-neo-white"
          >
            <span className={beatCreator ? 'text-neo-lime' : 'text-neo-pink'}>
              {scoreDiff > 0 ? '+' : scoreDiff < 0 ? '-' : ''}{displayDiff} {t('challengeResults.pts')}
            </span>
            <span aria-hidden="true" className="text-neo-white/40">·</span>
            <span>{wordCount} {t('challengeResults.words')}</span>
            <span aria-hidden="true" className="text-neo-white/40">·</span>
            <span className="capitalize">{t('challengeResults.longest')} {longest}</span>
          </m.div>
        </div>

        {/* Actions */}
        <m.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="space-y-4 lg:self-center"
        >
          <Button
            onClick={handlePlayAgain}
            className="w-full flex items-center justify-center gap-2 h-[58px] font-black text-lg uppercase tracking-wide rounded-neo border-3 border-neo-black shadow-hard-lg hover:shadow-hard-xl hover:-translate-y-1 transition bg-neo-lime text-neo-black"
          >
            {t('common.playAgain')}
          </Button>

          <ChallengeBackButton challenge={challenge} />

          <div className="flex items-center justify-center gap-5 text-[13px] font-bold text-neo-white">
            <button
              type="button"
              onClick={handleShare}
              data-testid="challenge-results-share"
              className="min-h-[44px] px-1 inline-flex items-center gap-1 hover:text-white hover:underline underline-offset-4"
            >
              {copied && <Check className="w-4 h-4 text-neo-lime" />}
              {copied ? t('common.copied') : t('challengeResults.shareResult')}
            </button>
            <button
              type="button"
              onClick={handleBackToHome}
              data-testid="challenge-results-home"
              className="min-h-[44px] px-1 hover:text-white hover:underline underline-offset-4"
            >
              {t('challengeResults.home')}
            </button>
          </div>

          {/* Banner Ads — CrazyGamesBanner covers web iframe; ResultsBannerSlot covers native AdMob. */}
          <div className="hidden md:block">
            <CrazyGamesBanner size="728x90" />
          </div>
          <div className="md:hidden">
            <CrazyGamesBanner size="320x50" />
          </div>
          <ResultsBannerSlot placement="challenge-complete" className="my-3" />
        </m.div>
      </m.div>
    </div>
  );
};

export default ChallengeResults;
