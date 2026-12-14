/**
 * ShareSection Component
 * Simplified share and retry section - platform icons moved to share modal
 */

'use client';

import React, { useRef, useCallback, useState, useEffect } from 'react';
import { Share2, RotateCcw, Loader2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CoinBalanceBadge } from '@/components/ui/CoinBalanceBadge';
import { cn } from '@/lib/utils';
import { isNative } from '@/utils/platform';
import { useRewardedAd } from '@/hooks/useRewardedAd';
import { useAdsSuppressed } from '@/hooks/useAdsSuppressed';
import { trackRewardedAdOffered } from '@/utils/growthTracking';

export interface ShareSectionProps {
  /** `share`: the compact row in the hero. `retry`: the try-again block, folded on the results screen. */
  show: 'share' | 'retry';
  solved: boolean;
  /** False on a previous day's results: retry resets today's play. */
  retryable?: boolean;
  onShare: () => void;
  /** Web retry path — spends coins (wrapped by useCoinActions). */
  onRetry: () => void | Promise<void>;
  /** Native retry path — runs after rewarded-ad reward; no coin spend. */
  onRetryFree?: () => void | Promise<void>;
  canAffordRetry: boolean;
  retryCost: number;
  currentCoins: number;
  /** Optional callback when coin spend starts - for animation */
  onSpendStart?: (position: { x: number; y: number }, amount: number) => void;
  t: (key: string) => string;
}

// Native-only retry button: rewarded ad gates a free retry. Web build never
// reaches this — the placeholder ad refuses rewards (see feedback memory).
function WatchAdRetryButton({
  onRetryFree,
  t,
}: {
  onRetryFree: () => void | Promise<void>;
  t: (key: string) => string;
}) {
  const [busy, setBusy] = useState(false);
  const { showAd, status, isAdAvailable, isPlaceholderCooldown } = useRewardedAd({
    rewardKind: 'feature',
    surface: 'retry',
    warm: true,
    onRewardEarned: async () => {
      setBusy(true);
      try {
        await onRetryFree();
      } finally {
        setBusy(false);
      }
    },
  });
  useEffect(() => {
    trackRewardedAdOffered('daily_retry');
  }, []);
  const disabled = busy || status === 'loading' || status === 'showing' || !isAdAvailable || isPlaceholderCooldown;

  return (
    <Button
      onClick={() => void showAd()}
      disabled={disabled}
      className="w-full py-3.5 text-lg font-black uppercase border-3 rounded-neo transition-[transform,translate,scale,rotate,box-shadow,background-color,border-color,color,opacity] bg-neo-orange text-neo-black border-neo-black shadow-hard hover:shadow-hard-lg hover:-translate-y-0.5 disabled:opacity-50"
    >
      {busy ? (
        <Loader2 className="me-2 w-5 h-5 animate-spin" />
      ) : (
        <Play className="me-2 w-5 h-5" />
      )}
      {t('wordHunt.results.watchAdRetry')}
    </Button>
  );
}

export const ShareSection: React.FC<ShareSectionProps> = ({
  show,
  solved,
  retryable = true,
  onShare,
  onRetry,
  onRetryFree,
  canAffordRetry,
  retryCost,
  currentCoins,
  onSpendStart,
  t,
}) => {
  const adsSuppressed = useAdsSuppressed();
  const useAdRetry = isNative() && !!onRetryFree && !adsSuppressed;
  const retryRef = useRef<HTMLButtonElement>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetryClick = useCallback(async () => {
    if (!canAffordRetry || isRetrying) return;

    // Trigger spend animation
    if (onSpendStart && retryRef.current) {
      const rect = retryRef.current.getBoundingClientRect();
      onSpendStart(
        { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
        retryCost,
      );
    }

    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  }, [canAffordRetry, isRetrying, onRetry, onSpendStart, retryCost]);

  if (show === 'retry') {
    if (solved || !retryable) return null;
    return (
      <div className="max-w-btn mx-auto space-y-2">
        {useAdRetry ? (
          // Native (Android/iOS): rewarded-ad gated retry — no coin spend.
          <WatchAdRetryButton onRetryFree={onRetryFree as () => void | Promise<void>} t={t} />
        ) : (
          <>
            <div className="flex justify-end">
              <CoinBalanceBadge balance={currentCoins} size="sm" canAfford={canAffordRetry} />
            </div>
            <Button
              ref={retryRef}
              onClick={handleRetryClick}
              disabled={!canAffordRetry || isRetrying}
              className={cn(
                "w-full py-3 text-base font-black uppercase border-3 rounded-neo transition-[transform,translate,scale,rotate,box-shadow,background-color,border-color,color,opacity]",
                canAffordRetry && !isRetrying
                  ? "bg-neo-orange text-neo-black border-neo-black shadow-hard-sm"
                  : "bg-neo-navy text-neo-white/40 border-neo-black cursor-not-allowed shadow-hard-sm"
              )}
            >
              {isRetrying ? <Loader2 className="me-2 w-5 h-5 animate-spin" /> : <RotateCcw className="me-2 w-5 h-5" />}
              {isRetrying ? t('common.loading') : t('wordHunt.results.retry')}
              <span className="ms-2 text-sm opacity-70">({retryCost}🪙)</span>
            </Button>
            {!canAffordRetry && (
              <p className="text-xs text-center text-neo-red font-bold">{t('wordHunt.results.earnMoreHint')}</p>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onShare}
      className="h-11 w-full rounded-neo border-3 border-neo-black bg-neo-cyan font-neo-display text-sm font-black text-neo-black shadow-hard-sm flex items-center justify-center gap-1.5 px-2 active:shadow-hard-pressed active:translate-x-px active:translate-y-px"
    >
      <Share2 className="w-4 h-4 shrink-0" strokeWidth={2.5} aria-hidden />
      <span>{t('wordHunt.results.share')}</span>
    </button>
  );
};

export default ShareSection;
