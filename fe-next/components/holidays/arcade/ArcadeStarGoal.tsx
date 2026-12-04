'use client';

import { Star } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { MAX_STARS } from '@/lib/holidays/arcade/stars';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';
import { cn } from '@/lib/utils';
import styles from './arcade.module.css';

export interface StarGoalView {
  game: ArcadeGameId;
  /** Stars this round earned. */
  stars: number;
  /** The count the stars grade (latkes served, tower height…). */
  stat: number;
  /** The next star's goal, null once all three are earned. */
  next: number | null;
  /** Most stars ever earned in this game, this round included. */
  bestStars: number;
}

/** exp-arcade-star-goals-v1: three stars and the one count that earns the next. */
export default function ArcadeStarGoal({ goal }: { goal: StarGoalView }) {
  const { t } = useLanguage();
  const label = t(`holiday.arcade.stars.stat.${goal.game}`);
  return (
    <div data-testid="arcade-stars" className="flex flex-col items-center gap-2">
      <p className="sr-only">{t('holiday.arcade.stars.earned', { n: goal.stars, total: MAX_STARS })}</p>
      <div className="flex items-end gap-1.5" aria-hidden="true">
        {Array.from({ length: MAX_STARS }, (_, i) => (
          <Star
            key={i}
            style={{ animationDelay: `${120 + i * 160}ms` }}
            className={cn(
              'stroke-[2.5] stroke-black',
              i === 1 ? 'size-14' : 'size-11 mb-1',
              i < goal.stars ? cn('fill-neo-holiday-gold', styles.pop) : 'fill-neo-navy-light opacity-70',
            )}
          />
        ))}
      </div>
      {goal.next === null ? (
        <p className="rounded-full border-[3px] border-black bg-neo-holiday-gold px-4 py-1 font-neo-display text-base font-black text-neo-navy shadow-hard">
          {t('holiday.arcade.stars.all')}
        </p>
      ) : (
        <div className="w-full max-w-xs rounded-xl border-[3px] border-black bg-neo-navy-light px-3 py-2 shadow-hard">
          <p className="flex items-center justify-between gap-2 font-neo-display text-sm font-black">
            <span>{t('holiday.arcade.stars.next')}</span>
            <span dir="ltr" className="tabular-nums">
              {goal.stat}/{goal.next}
            </span>
          </p>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-black bg-neo-navy" aria-hidden="true">
            <div
              className="h-full origin-left bg-neo-holiday-gold rtl:origin-right"
              style={{ transform: `scaleX(${Math.min(1, goal.stat / goal.next)})` }}
            />
          </div>
          <p className="mt-1 text-start text-xs font-bold text-neo-white/80">{label}</p>
        </div>
      )}
    </div>
  );
}
