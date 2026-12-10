'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { buildTodayPlan, type TodayPlan } from '@/lib/quickPlay/todayPlan';

export interface QuickTodayPlanState {
  plan: TodayPlan;
  streak: number;
  /** Set while a required daily game is still unplayed today; the results CTA bar shows it. */
  daily?: { label: string; href: string; onClick: () => void };
}

/** Today's daily games as the hub sees them, plus the streak, for the Quick Play results screen. */
export function useTodayPlan(locale: string, mode: string): QuickTodayPlanState {
  const { t } = useLanguage();
  const played = useDailyPlayedStatus();
  // The hub's own streak source (server when signed in, this device for a guest).
  const streak = played.loading ? 0 : played.streak.current;
  const { wordHunt, wordWheel, wordTower, connections } = played.today;
  const plan = useMemo(
    () =>
      buildTodayPlan(
        { 'word-hunt': wordHunt, 'word-wheel': wordWheel, 'word-tower': wordTower, connections },
        locale,
      ),
    [wordHunt, wordWheel, wordTower, connections, locale],
  );
  const next = played.loading ? null : plan.next;

  const tracked = useRef(false);
  useEffect(() => {
    if (!next || tracked.current) return;
    tracked.current = true;
    trackGrowthEvent('quick_today_plan_shown', { next: next.id, required_done: plan.requiredDone, streak, mode });
  }, [next, plan.requiredDone, streak, mode]);

  const daily = next
    ? {
        href: next.href,
        label: next.minutes
          ? t('quickLoop.todayPlan.ctaTimed', { game: t(next.titleKey), n: String(next.minutes) })
          : t('quickLoop.todayPlan.cta', { game: t(next.titleKey) }),
        onClick: () =>
          trackGrowthEvent('quick_today_plan_clicked', { next: next.id, required_done: plan.requiredDone, mode }),
      }
    : undefined;

  return { plan, streak, daily };
}
