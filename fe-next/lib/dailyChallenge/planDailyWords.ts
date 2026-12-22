/**
 * Decides which upcoming days need a new daily Word Hunt answer, and which word each gets.
 * Pure and repeatable: the same rows always give the same plan.
 */
import { DAILY_WORD_POOL, type DailyWordLanguage } from '@/utils/dailyChallenge/dailyWordPool';
import { hashString, mulberry32 } from '@/utils/dailyChallenge/prng';

/** An answer may come back only after this many days, unless the whole pool is used up. */
export const NO_REPEAT_DAYS = 365;

export interface StoredDailyWord {
  date: string;
  word: string;
  /** Set by an admin by hand: never replaced. */
  chosenByHuman: boolean;
}

export interface PlannedDailyWord {
  date: string;
  word: string;
}

const DAY_MS = 86_400_000;
const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY_MS;

export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Plans the `days` days after `today`. Today and past days are never touched: people are playing them. */
export function planDailyWords(input: {
  language: DailyWordLanguage;
  today: string;
  days: number;
  stored: readonly StoredDailyWord[];
}): PlannedDailyWord[] {
  const { language, today, days, stored } = input;
  const pool = DAILY_WORD_POOL[language];
  const inPool = new Set(pool);
  const byDate = new Map(stored.map((s) => [s.date, s]));

  const usedOn = new Map<string, number[]>();
  const markUsed = (word: string, date: string) =>
    usedOn.set(word, [...(usedOn.get(word) ?? []), dayNumber(date)]);
  for (const s of stored) markUsed(s.word.toUpperCase(), s.date);

  const plan: PlannedDailyWord[] = [];
  for (let i = 1; i <= days; i++) {
    const date = addDays(today, i);
    const existing = byDate.get(date);
    if (existing && (existing.chosenByHuman || inPool.has(existing.word.toUpperCase()))) continue;

    const day = dayNumber(date);
    let best = pool[0];
    let bestGap = -1;
    let bestRank = 0;
    for (const word of pool) {
      const gap = Math.min(NO_REPEAT_DAYS, ...(usedOn.get(word) ?? []).map((d) => Math.abs(d - day)));
      if (gap < bestGap) continue;
      // The hash alone sorts near-alphabetically; the generator scrambles it.
      const rank = mulberry32(hashString(`${date}|${language}|${word}`))();
      if (gap > bestGap || rank > bestRank) {
        best = word;
        bestGap = gap;
        bestRank = rank;
      }
    }
    markUsed(best, date);
    plan.push({ date, word: best });
  }
  return plan;
}
