/**
 * Today's plan on the Quick Play results screen.
 *
 * PostHog (lexiclash, Nov 2 - Dec 10): players who never touch a daily come
 * back within 7 days 3% of the time; players who try one after another mode
 * come back 23%. The old post-game daily card (TomorrowCard, MP results) was
 * seen by 158 people and tapped by 2, so the plan names the next game and puts
 * it one tap away instead of linking the hub.
 */
import { dailyModeHref, dailyModesFor, type DailyModeId } from '@/lib/dailyModes';

export type PlayedToday = Partial<Record<DailyModeId, boolean>>;

export interface TodayPlanStep {
  id: DailyModeId;
  titleKey: string;
  href: string;
  optional: boolean;
  done: boolean;
  /** Minutes on the clock, where the game has a fixed one. */
  minutes?: number;
}

export interface TodayPlan {
  steps: TodayPlanStep[];
  requiredDone: number;
  requiredTotal: number;
  /** First unplayed required game; null once the day is cleared. */
  next: TodayPlanStep | null;
}

const MINUTES: Partial<Record<DailyModeId, number>> = { 'word-wheel': 2 };

export function buildTodayPlan(played: PlayedToday, locale: string): TodayPlan {
  const steps = dailyModesFor(locale).map<TodayPlanStep>((mode) => ({
    id: mode.id,
    titleKey: mode.titleKey,
    href: dailyModeHref(mode, locale),
    optional: mode.optional === true,
    done: played[mode.id] === true,
    ...(MINUTES[mode.id] ? { minutes: MINUTES[mode.id] } : {}),
  }));
  const required = steps.filter((s) => !s.optional);
  return {
    steps,
    requiredDone: required.filter((s) => s.done).length,
    requiredTotal: required.length,
    next: required.find((s) => !s.done) ?? null,
  };
}
