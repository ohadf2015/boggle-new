import type { DailyGame } from '@/shared/v2/types';

const KEY = 'lexiclash-v2-daily';

/** Remember on this phone that today's game is done, for the daily page. The server holds the score. */
export function markDaily(day: string, game: DailyGame): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day, games: [...new Set([...doneDaily(day), game])] }));
  } catch {
    /* the daily page then offers it again, and the game shows the result */
  }
}

export function doneDaily(day: string): DailyGame[] {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { day: string; games: DailyGame[] } | null;
    return m?.day === day && Array.isArray(m.games) ? m.games : [];
  } catch {
    return [];
  }
}
