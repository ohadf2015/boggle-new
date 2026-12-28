import type { DailyGame } from '@/shared/v2/types';

const KEY = 'lexiclash-v2-daily';
const BEST_KEY = 'lexiclash-v2-week';
const WEEK_MS = 6 * 86_400_000;

/** Remember on this phone that today's game is done, for the daily page. The server holds the score. */
export function markDaily(day: string, game: DailyGame): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day, games: [...new Set([...doneDaily(day), game])] }));
  } catch {
    /* the daily page then offers it again, and the game shows the result */
  }
}

/** Today's Blast 3D is done on this phone: it fills Word Hunt's place in the day. */
export const playedBlastToday = (day: string): boolean => doneDaily(day).includes('run');

export function doneDaily(day: string): DailyGame[] {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { day: string; games: DailyGame[] } | null;
    return m?.day === day && Array.isArray(m.games) ? m.games : [];
  } catch {
    return [];
  }
}

/** Keeps the last seven days' scores on this phone. True when today beats every other one; a first day beats nobody. */
export function isWeekBest(day: string, score: number): boolean {
  try {
    const saved = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}') as Record<string, number>;
    const from = Date.parse(day) - WEEK_MS;
    const others = Object.entries(saved).filter(([d, n]) => d !== day && Date.parse(d) >= from && Date.parse(d) < Date.parse(day) && typeof n === 'number');
    localStorage.setItem(BEST_KEY, JSON.stringify(Object.fromEntries([...others, [day, score]])));
    return others.length > 0 && others.every(([, n]) => score > n);
  } catch {
    return false;
  }
}
