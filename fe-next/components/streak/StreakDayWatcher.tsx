'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReducedEffects } from '@/hooks/useReducedEffects';
import { useStreakView } from '@/hooks/useStreakView';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { claimOnce } from '@/lib/daily/streakToastOnce';
import { StreakFlame } from './StreakFlame';
import { streakDayKey, streakDayToCelebrate, type StreakDaySnapshot } from './streakDayMoment';

export const STREAK_DAY_MOMENT_MS = 3800;
/** Lets the time-up banner clear and the results screen land before the flame drops in. */
const SHOW_DELAY_MS = 2000;

/** Once a day, the moment the streak number moves after a game: "Day N", and what tomorrow makes it. */
export function StreakDayWatcher() {
  const view = useStreakView();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [reducedEffects] = useReducedEffects();
  const prev = useRef<StreakDaySnapshot | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const playerId = user?.id ?? 'guest';
  const { loading, isGuest, current, playedToday } = view;

  useEffect(() => {
    const next = { loading, isGuest, current, playedToday };
    const today = getDailyChallengeDate();
    const celebrate = streakDayToCelebrate(prev.current, next, today);
    prev.current = next;
    if (celebrate === null) return undefined;
    const timer = setTimeout(() => {
      if (!claimOnce(streakDayKey(playerId, today))) return;
      setDays(celebrate);
      trackGrowthEvent('streak_day_moment_shown', { streak: celebrate, guest: isGuest });
    }, SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [loading, isGuest, current, playedToday, playerId]);

  useEffect(() => {
    if (days === null) return undefined;
    const timer = setTimeout(() => setDays(null), STREAK_DAY_MOMENT_MS);
    return () => clearTimeout(timer);
  }, [days]);

  if (days === null || typeof document === 'undefined') return null;
  return createPortal(
    <button
      type="button"
      role="status"
      aria-live="polite"
      data-testid="streak-day-moment"
      onClick={() => setDays(null)}
      className={`fixed bottom-[calc(max(var(--bottom-stack-height,0px),var(--cookie-consent-height,0px))+12px)] [body:has([data-results-next-bar])_&]:bottom-[calc(var(--admob-banner-height,0px)+216px)] left-1/2 z-[60] flex w-[min(92vw,360px)] -translate-x-1/2 items-center gap-3 rounded-neo border-[3px] border-neo-black bg-neo-navy-light px-3 py-2.5 text-start shadow-hard-lg [body:has([data-testid=streak-saved-moment])_&]:mb-26 ${
        reducedEffects ? '' : 'animate-in zoom-in-90 slide-in-from-bottom-4 duration-300'
      }`}
    >
      <StreakFlame days={days} size={52} animated={!reducedEffects} className="shrink-0" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-neo-display text-lg font-black leading-tight text-neo-orange">
          {days === 1 ? t('dailyStreak.dayMoment.started') : t('dailyStreak.dayMoment.extended', { days })}
        </span>
        <span className="font-neo-body text-xs font-semibold text-neo-white/80">
          {t('dailyStreak.dayMoment.tomorrow', { days: days + 1 })}
        </span>
      </span>
    </button>,
    document.body,
  );
}

export default StreakDayWatcher;
