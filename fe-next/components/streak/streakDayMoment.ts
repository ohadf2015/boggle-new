import { cheerMilestone } from './milestoneCheer';

export interface StreakDaySnapshot {
  loading: boolean;
  isGuest: boolean;
  current: number;
  playedToday: boolean;
}

export const streakDayKey = (playerId: string, today: string) => `lc:streak-day:${playerId}:${today}`;

/** The streak day to celebrate when this screen just saw today become played, else null. */
export function streakDayToCelebrate(
  prev: StreakDaySnapshot | null,
  next: StreakDaySnapshot,
  today: string,
): number | null {
  if (!prev || prev.loading || next.loading) return null;
  if (prev.isGuest !== next.isGuest) return null;
  if (prev.playedToday || !next.playedToday || next.current < 1) return null;
  if (cheerMilestone(next.current, true, today)) return null;
  return next.current;
}
