'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { DAILY_MODES, type DailyModeId, type DailyResultsModeId } from '@/lib/dailyModes';
import { StreakFlame } from '@/components/streak/StreakFlame';
import { DailyResultsSocial } from './DailyResultsHero';

const PLAYED_KEY: Record<DailyModeId, 'wordWheel' | 'wordHunt' | 'connections'> = {
  'word-wheel': 'wordWheel',
  'word-hunt': 'wordHunt',
  connections: 'connections',
};

/** Every daily resets at midnight UTC. */
function msUntilNextUtcDay(now = new Date()): number {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime();
}

function hhmm(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Group 3 of the scoreboard, one card: streak, today's count and the next reset, mode extras, then the shared social block. */
/** On Word Tower's own daily results the count is the daily challenge's: the climb is not part of it. */
export function DailyResultsHook({ mode, score, children }: { mode: DailyResultsModeId; score?: number; children?: ReactNode }) {
  const { t } = useLanguage();
  const played = useDailyPlayedStatus();
  const [left, setLeft] = useState(() => msUntilNextUtcDay());
  useEffect(() => {
    const id = window.setInterval(() => setLeft(msUntilNextUtcDay()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const streak = played.streak?.current ?? 0;
  // This screen IS the finish: don't wait for the score post to count it.
  const done = DAILY_MODES.filter((d) => d.id === mode || played.today[PLAYED_KEY[d.id]]).length;

  return (
    <div data-testid="daily-results-hook-card" className="flex flex-col gap-3 rounded-neo border-3 border-neo-black bg-neo-navy-light p-2.5 shadow-hard-sm">
      <div data-testid="daily-results-hook" className="flex min-h-9 items-center gap-2 px-0.5 text-sm font-black text-neo-white">
        {streak > 0 && (
          <span
            data-testid="daily-results-streak"
            aria-label={t('daily.results.heroStreak', { n: streak })}
            className="flex shrink-0 items-center gap-1 rounded-full border-2 border-neo-black bg-neo-orange px-2 py-0.5 tabular-nums text-neo-black"
          >
            <StreakFlame days={streak} size={16} />
            {streak}
          </span>
        )}
        <span data-testid="daily-trail-count" className="shrink-0 tabular-nums text-neo-white/80">
          {t('daily.results.trailCount', { n: done, total: DAILY_MODES.length })}
        </span>
        <span data-testid="daily-results-next-in" className="ms-auto flex min-w-0 items-center gap-1 text-xs text-neo-white/60">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{t('daily.results.nextDailyIn', 'New in')}</span>
          <span className="font-mono tabular-nums text-neo-cyan" dir="ltr">{hhmm(left)}</span>
        </span>
      </div>
      {children}
      <DailyResultsSocial mode={mode} score={score} />
    </div>
  );
}

export default DailyResultsHook;
