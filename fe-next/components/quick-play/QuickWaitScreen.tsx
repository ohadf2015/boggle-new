'use client';

import type { ReactNode } from 'react';
import { AmbientBackdrop } from '@/components/motion/AmbientBackdrop';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/button';
import { LoadingDancer } from '@/components/ui/LoadingDancer';
import { useLanguage } from '@/contexts/LanguageContext';
import { quickRank } from './quickRank';
import type { AnsweredChallenge, ChallengeInfo } from './useQuickChallenge';

interface QuickWaitScreenProps {
  /** Set when the board couldn't be fetched; null while it is on its way. */
  loadError: 'failed' | 'rateLimited' | null;
  roundIndex: number;
  totalPoints: number | null;
  challenge: ChallengeInfo | null;
  answered: AnsweredChallenge | null;
  onBack: () => void;
  onRetry: () => void;
}

function Banner({ testId, className, children }: { testId: string; className: string; children: ReactNode }) {
  return (
    <div
      className={`mx-5 mt-4 rounded-2xl border-neo-thick border-black p-3 text-center font-neo-display text-sm font-semibold shadow-hard ${className}`}
      data-testid={testId}
    >
      {children}
    </div>
  );
}

/** Between rounds: the board is loading, or it failed and can be retried. */
export function QuickWaitScreen({ loadError, roundIndex, totalPoints, challenge, answered, onBack, onRetry }: QuickWaitScreenProps) {
  const { t } = useLanguage();
  const rank = totalPoints === null ? null : quickRank(totalPoints);
  return (
    <div
      className="relative isolate flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-neo-navy"
      data-testid="quick-play-hub"
    >
      <AmbientBackdrop theme="solo" />

      <header className="relative z-[1] flex shrink-0 items-center justify-between px-4 pt-3 sm:px-5 sm:pt-5">
        <BackButton onClick={onBack} label={t('common.back')} isDarkMode />
        <div className="text-center">
          <h1 className="font-neo-display text-xl font-bold tracking-wide text-neo-cream outline-none! drop-shadow-[0_2px_0_rgba(0,0,0,0.45)] sm:text-2xl">
            {t('quickPlay.solo.title')}
          </h1>
          <span className="inline-block -rotate-2 rounded-lg border-2 border-black bg-neo-yellow px-2 py-0.5 text-[10px] font-bold tracking-[2px] text-black shadow-hard-sm">
            BETA
          </span>
        </div>
        <div className="flex items-stretch divide-x-2 divide-black rtl:divide-x-reverse rounded-xl border-neo-thick border-black bg-neo-navy-elevated text-center font-neo-display text-xs font-semibold shadow-hard" data-testid="quick-header-stats">
          {/* The rank names have voice but no implied order, so the chip carries the points too. */}
          {rank && (
            <div className="px-3 py-2" data-testid="quick-rank-chip">
              <span className={rank.color}>{t(`quickPlay.solo.rank.${rank.key}`)}</span>
              <b className="block text-base text-neo-cream">{totalPoints}</b>
            </div>
          )}
          <div className="px-3 py-2 text-neo-cream">
            {t('quickPlay.solo.round')}
            <b className="block text-base text-neo-cozy">{roundIndex}</b>
          </div>
        </div>
      </header>

      {challenge ? (
        <Banner testId="quick-challenge-banner" className="bg-neo-cozy text-black">
          {t('quickPlay.solo.challengeBanner', {
            name: challenge.challengerName,
            pct: String(challenge.challengerScorePct),
          })}
        </Banner>
      ) : answered ? (
        <Banner testId="quick-answered-banner" className="bg-neo-navy-elevated text-neo-cream">
          {t('quickPlay.solo.answeredBanner', {
            name: answered.name,
            theirPct: String(answered.theirPct),
            yourPct: String(answered.yourPct),
          })}
        </Banner>
      ) : null}

      <div className="relative z-[1] flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-5 pb-8">
        {loadError ? (
          <>
            <div
              className="w-full max-w-sm rounded-2xl border-neo-thick border-black bg-neo-red p-3 text-center font-neo-display text-sm font-semibold text-white shadow-hard"
              data-testid="quick-load-error"
              role="alert"
            >
              {t(loadError === 'rateLimited' ? 'quickPlay.solo.loadRateLimited' : 'quickPlay.solo.loadError')}
            </div>
            <Button
              press="chunky"
              variant="success"
              size="lg"
              data-testid="quick-load-retry"
              onClick={onRetry}
              className="min-h-14 px-8 font-neo-display"
            >
              {t('common.retry', 'Try Again')}
            </Button>
          </>
        ) : (
          /* Board build is a real wait (fetch + a held beat). A dancing mascot is
             what the rest of the app puts on a loading surface. */
          <div className="flex flex-col items-center gap-1" data-testid="quick-loading-mascot">
            <LoadingDancer styleKey="arcade" className="h-20 w-20 sm:h-24 sm:w-24" />
            <span className="font-neo-display text-xs tracking-wide text-neo-cream/80">{t('quickPlay.solo.loading')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
