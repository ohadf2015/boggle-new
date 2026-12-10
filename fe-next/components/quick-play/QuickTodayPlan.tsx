'use client';

import { Check, Flame } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TodayPlan } from '@/lib/quickPlay/todayPlan';

/**
 * Look C of the Dec 10 mode audit: after every board, today's daily games and
 * the streak sit under the score, so the reason to come back tomorrow is on
 * screen while the player is still warm. The button lives in the CTA bar.
 */
export function QuickTodayPlan({ plan, streak }: { plan: TodayPlan; streak: number }) {
  const { t } = useLanguage();
  const rows = [
    { key: 'board', label: t('quickLoop.todayPlan.board'), done: true, optional: false, isNext: false },
    ...plan.steps.map((s) => ({
      key: s.id,
      label: s.minutes ? `${t(s.titleKey)} · ${t('quickLoop.todayPlan.minutes', { n: String(s.minutes) })}` : t(s.titleKey),
      done: s.done,
      optional: s.optional,
      isNext: plan.next?.id === s.id,
    })),
  ];
  return (
    <section
      data-testid="quick-today-plan"
      aria-label={t('quickLoop.todayPlan.title')}
      className="w-full max-w-sm rounded-2xl border-[3px] border-black bg-neo-yellow p-3 text-neo-black shadow-hard"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <h2 className="font-neo-display text-base font-bold">{t('quickLoop.todayPlan.title')}</h2>
        {streak > 0 && (
          <span
            data-testid="quick-today-plan-streak"
            className="flex items-center gap-1 rounded-lg border-2 border-black bg-neo-red px-2 py-0.5 font-neo-display text-xs font-bold text-neo-white"
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {t('quickPlay.solo.dayStreak', '{days}-day streak', { days: String(streak) })}
          </span>
        )}
      </div>
      <ol className="flex flex-col">
        {rows.map((r, i) => (
          <li
            key={r.key}
            data-testid={`quick-today-plan-${r.key}`}
            data-done={r.done || undefined}
            className={`flex items-center gap-2 border-b-2 border-dashed border-black/15 py-1.5 text-sm font-bold last:border-b-0 ${r.optional && !r.done ? 'opacity-70' : ''}`}
          >
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-black text-xs ${r.done ? 'bg-neo-lime' : 'bg-neo-white'}`}
            >
              {r.done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`min-w-0 flex-1 truncate ${r.done ? 'line-through decoration-2' : ''}`}>{r.label}</span>
            {r.optional && !r.done && (
              <span className="shrink-0 text-[11px] font-bold uppercase">{t('daily.hub.bonusTag')}</span>
            )}
            {r.isNext && (
              <span className="shrink-0 rounded-md border-2 border-black bg-neo-cyan px-1.5 text-[11px] font-bold">
                {t('quickLoop.todayPlan.now')}
              </span>
            )}
            <span className="sr-only">{r.done ? t('quickLoop.todayPlan.done') : ''}</span>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-xs font-bold text-black/70" data-testid="quick-today-plan-count">
        {t('quickLoop.todayPlan.count', { done: String(plan.requiredDone), total: String(plan.requiredTotal) })}
      </p>
    </section>
  );
}
