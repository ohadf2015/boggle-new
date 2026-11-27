'use client';

import { useState, type CSSProperties } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { cn } from '@/lib/utils';
import { WordTreeArt } from './WordTreeArt';
import { WordGardenSheet } from './WordGardenSheet';
import { TreeStageUp } from './TreeStageUp';
import { useTreeGrowth } from './useTreeGrowth';
import { useWordTree } from './useWordTree';
import s from './wordTreeMotion.module.css';

/** Academy home: a small tree by the dock; tapping it opens the Word Garden. */
export function HomeTreeButton({ userId, questHref, className }: { userId: string; questHref: string; className?: string }) {
  const { t } = useLanguage();
  const reduced = useEduReducedMotion();
  const { tree, words } = useWordTree(!!userId);
  const growth = useTreeGrowth(userId, tree);
  const [garden, setGarden] = useState(false);
  if (!tree) return null;
  const stage = t(`wordTree.stage.${tree.stage}`, tree.stage);
  const fromPoints = growth.ready ? growth.fromPoints : undefined;

  return (
    <>
      <button
        type="button"
        data-testid="academy-tree"
        onClick={() => setGarden(true)}
        aria-label={t('wordTree.homeAria', 'Your word tree: {stage}. Open the Word Garden', { stage })}
        className={cn('pointer-events-auto relative flex w-20 flex-col items-center rounded-neo', EDU_FOCUS, growth.gained > 0 && !reduced && s.pulseOnce, className)}
      >
        <WordTreeArt tree={tree} fromPoints={fromPoints} label={stage} className="w-full drop-shadow-[0_3px_0_rgb(16_17_20/0.35)]" />
        <span className="-mt-2 whitespace-nowrap rounded-full border-2 border-neo-black bg-edu-surface px-1.5 font-neo-display text-[11px] font-black leading-4 text-edu-ink">
          {stage}
        </span>
        {growth.gained > 0 && (
          <span
            aria-hidden
            data-testid="academy-tree-gained"
            className={cn('absolute -top-2 end-0 rounded-full border-2 border-neo-black bg-neo-yellow px-1.5 font-neo-display text-xs font-black text-neo-black', reduced ? s.fadeIn : s.popIn)}
            style={{ '--d': '600ms' } as CSSProperties}
          >
            +{growth.gained}
          </span>
        )}
        {tree.dry > 0 && <span className="sr-only">{t('wordTree.needsWaterCount', '{count} need water', { count: tree.dry })}</span>}
      </button>
      <WordGardenSheet open={garden} onOpenChange={setGarden} words={words} tree={tree} questHref={questHref} />
      {growth.stageUp && <TreeStageUp tree={tree} fromPoints={growth.fromPoints} onClose={growth.dismissStageUp} />}
    </>
  );
}
