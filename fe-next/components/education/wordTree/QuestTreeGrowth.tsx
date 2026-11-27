'use client';

import type { CSSProperties } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import type { WordTree } from '@/lib/education/wordTree/wordTree';
import { cn } from '@/lib/utils';
import { TreeProgress } from './WordTreeCard';
import { TreeStageUp } from './TreeStageUp';
import { WordTreeArt } from './WordTreeArt';
import { useTreeGrowth } from './useTreeGrowth';
import s from './wordTreeMotion.module.css';

/** Quest end: the growth this quest earned flies into the tree; a new stage celebrates once. */
export function QuestTreeGrowth({ userId, before, after }: { userId: string; before: WordTree; after: WordTree }) {
  const { t } = useLanguage();
  const reduced = useEduReducedMotion();
  const growth = useTreeGrowth(userId, after, before);
  const gained = Math.max(0, after.points - before.points);
  const stage = t(`wordTree.stage.${after.stage}`, after.stage);

  return (
    <section data-testid="quest-tree" aria-label={t('wordTree.title', 'Your word tree')} className="edu-card flex items-center gap-3 px-3 py-2">
      <div className="relative w-16 shrink-0">
        <WordTreeArt tree={after} fromPoints={before.points} label={stage} className="w-full" />
        {gained > 0 && !reduced && (
          <span aria-hidden className={cn('absolute bottom-1 start-1/2 -translate-x-1/2 rounded-full border-2 border-neo-black bg-neo-yellow px-1.5 font-neo-display text-xs font-black text-neo-black', s.flyIn)} style={{ '--d': '700ms' } as CSSProperties}>
            +{gained}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-neo-display text-lg font-black leading-tight">
          {gained > 0 ? t('wordTree.questGrew', 'Your tree grew') : t('wordTree.title', 'Your word tree')}
          <span className="font-neo-body text-sm font-bold"> · {stage}</span>
        </p>
        {gained > 0 && (
          <span data-testid="quest-tree-gained" className={cn('self-start rounded-full border-2 border-neo-black bg-neo-lime px-2 font-neo-body text-xs font-black text-neo-black', reduced ? s.fadeIn : s.popIn)} style={{ '--d': '900ms' } as CSSProperties}>
            {t('wordTree.questPoints', '+{count} growth', { count: gained })}
          </span>
        )}
        {growth.ready && <TreeProgress tree={after} fromPoints={before.points} />}
      </div>
      {growth.stageUp && <TreeStageUp tree={after} fromPoints={before.points} onClose={growth.dismissStageUp} />}
    </section>
  );
}
