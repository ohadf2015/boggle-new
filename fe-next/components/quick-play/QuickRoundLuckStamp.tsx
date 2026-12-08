'use client';

import { useEffect } from 'react';
import posthog from '@/lib/analytics/lazyPosthog';
import type { RoundLuck } from '@/shared/utils/roundLuck';

interface Props {
  luck: RoundLuck;
  mode: string;
  signedIn: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export function QuickRoundLuckStamp({ luck, mode, signedIn, t }: Props) {
  useEffect(() => {
    posthog.capture('growth:round_luck_shown', {
      tier: luck.tier,
      multiplier: luck.multiplier,
      bonus_coins: luck.bonusCoins,
      mode,
      signed_in: signedIn,
    });
  }, [luck.tier, luck.multiplier, luck.bonusCoins, mode, signedIn]);

  const jackpot = luck.tier === 'jackpot';
  return (
    <div
      data-testid="quick-round-luck"
      role="status"
      className={`motion-safe:animate-[neo-pop-in_0.35s_ease-out] flex -rotate-2 flex-col items-center rounded-lg border-[3px] border-black px-3 py-1 text-black shadow-hard ${
        jackpot ? 'bg-neo-pink' : 'bg-neo-lime'
      }`}
    >
      <span className="font-neo-display text-base font-black uppercase leading-tight">
        {t(`quickPlay.luck.${luck.tier}`, { multiplier: luck.multiplier })}
      </span>
      <span className="text-[11px] font-bold">{t('quickPlay.luck.bonus', { coins: luck.bonusCoins })}</span>
    </div>
  );
}
