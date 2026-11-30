'use client';

/**
 * PracticeLevelStrip — the student's level, in one card above the picker.
 *
 * It replaces a bare XP bar with a "level" word at one end of a row and
 * "XP 0 / 264" at the other. In RTL the bidi algorithm reordered that run, so
 * a student with 0 of 264 XP read "264 / 0" over an empty bar and the bar looked
 * broken. The numbers are not wrong, the presentation was: the fraction now sits
 * in its own `dir="ltr"` run, directly over the bar it describes, next to a
 * level badge that says which level the bar belongs to.
 *
 * Progress maths stays in `getXpProgress`; this only draws it.
 */

import { memo, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getXpProgress } from '@/backend/modules/xpManager';
import { SpringProgress } from '@/components/motion/SpringProgress';
import StreakBonusIndicator from '@/components/education/StreakBonusIndicator';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';

export interface PracticeLevelStripProps {
  totalXp: number;
  /** Current streak in days; the flame only shows above zero. */
  streak: number;
}

const PracticeLevelStrip = memo(function PracticeLevelStrip({ totalXp, streak }: PracticeLevelStripProps) {
  const { t } = useLanguage();
  const reducedMotion = useEduReducedMotion();
  const progress = useMemo(() => getXpProgress(totalXp), [totalXp]);

  return (
    <div
      data-testid="practice-level-strip"
      className="flex shrink-0 items-center gap-3 rounded-neo border-[3px] border-edu-line bg-edu-surface px-3 py-2 shadow-hard"
    >
      <span
        data-testid="practice-level-badge"
        role="img"
        aria-label={`${t('education.xp.level')} ${progress.currentLevel}`}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3px] border-neo-black bg-neo-lime font-neo-display text-xl font-black leading-none text-neo-black tabular-nums"
      >
        {progress.currentLevel}
      </span>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-baseline justify-between gap-2 font-neo-body text-xs font-bold leading-none text-edu-ink">
          <span data-testid="practice-level-next" className="truncate">
            {progress.isMaxLevel
              ? t('education.xp.maxLevel')
              : (
                <>
                  {t('education.xp.nextLevel')}{' '}
                  <span className="tabular-nums text-edu-lime-ink">{progress.currentLevel + 1}</span>
                </>
              )}
          </span>
          {!progress.isMaxLevel && (
            <span data-testid="practice-level-xp" dir="ltr" className="shrink-0 tabular-nums">
              {progress.xpInCurrentLevel} / {progress.xpNeededForNextLevel} {t('education.xp.xpLabel')}
            </span>
          )}
        </div>
        <SpringProgress
          value={progress.isMaxLevel ? 1 : progress.xpInCurrentLevel}
          max={progress.isMaxLevel ? 1 : progress.xpNeededForNextLevel}
          label={t('common.aria.levelProgress')}
          tone="lime"
          animateOnMount={!reducedMotion}
          className="h-3 border-[3px] border-edu-line bg-edu-page"
        />
      </div>

      {streak > 0 && <StreakBonusIndicator currentStreak={streak} size="sm" />}
    </div>
  );
});

export default PracticeLevelStrip;
