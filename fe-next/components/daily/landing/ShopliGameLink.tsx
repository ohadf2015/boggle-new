'use client';

import { ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useBragSharer } from '@/components/share/BragButton';
import { useSocialCapabilities } from '@/hooks/useSocialCapabilities';
import { supplyRegion } from '@/lib/education/teacherSupplies';
import { trackGrowthEvent } from '@/utils/growthTracking';

/** One more daily game for a player who finished ours. Hidden from students and declared children: it leads to a shopping site. */
export function ShopliGameLink() {
  const { t, language } = useLanguage();
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  const { tier } = useSocialCapabilities();
  const { canBrag } = useBragSharer();
  const region = supplyRegion(language);
  if (!region || isOnCrazyGamesPlatform || tier === 'child' || !canBrag) return null;
  return (
    <p className="text-xs font-bold text-neo-white/80">
      <a
        href={`https://www.tryshopli.com/${region}/game?utm_source=lexiclash&utm_medium=referral&utm_campaign=daily_all_clear`}
        target="_blank"
        rel="sponsored noopener"
        data-testid="all-clear-shopli-link"
        onClick={() => trackGrowthEvent('shopli_link_click', { placement: 'daily_all_clear', target: 'price_game', language })}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm text-neo-cyan underline underline-offset-4 hover:text-neo-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan"
      >
        {t('daily.allClear.shopliGame')}
        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
      </a>
      <span className="block">{t('daily.allClear.shopliNote')}</span>
    </p>
  );
}
