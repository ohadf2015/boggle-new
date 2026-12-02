'use client';

import { useState, type CSSProperties } from 'react';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { cn } from '@/lib/utils';
import { WordTreeArt } from './WordTreeArt';
import { WordGardenSheet } from './WordGardenSheet';
import { TreeStageUp } from './TreeStageUp';
import { useTreeGrowth } from './useTreeGrowth';
import { useWordTree } from './useWordTree';
import { thirstyLabel } from './treeLabels';
import s from './wordTreeMotion.module.css';

/** Academy home: a small tree by the dock; tapping it opens the Word Garden. */
export function HomeTreeButton({ userId, questHref, className }: { userId: string; questHref: string; className?: string }) {
  const { t } = useLanguage();
  const reduced = useEduReducedMotion();
  const { tree, words, failed, retry } = useWordTree(!!userId);
  const growth = useTreeGrowth(userId, tree);
  const [garden, setGarden] = useState(false);
  if (failed) {
    return (
      <button
        type="button"
        data-testid="academy-tree-retry"
        onClick={retry}
        aria-label={t('wordTree.loadErrorRetry', "Couldn't load your word tree. Try again")}
        className={cn('pointer-events-auto grid aspect-square place-items-center rounded-full border-[3px] border-neo-black bg-edu-surface text-edu-ink shadow-edu-lip-sm', EDU_FOCUS, className)}
      >
        <RotateCcw aria-hidden className="size-5" strokeWidth={3} />
      </button>
    );
  }
  if (!tree) return <span aria-hidden="true" data-testid="academy-tree-pending" className={cn('block aspect-square', className)} />;
  const stage = t(`wordTree.stage.${tree.stage}`, tree.stage);
  const fromPoints = growth.ready ? growth.fromPoints : undefined;

  return (
    <>
      <button
        type="button"
        data-testid="academy-tree"
        onClick={() => setGarden(true)}
        aria-label={t('wordTree.homeAria', 'Your word tree: {stage}. Open the Word Garden', { stage })}
        className={cn('pointer-events-auto relative flex aspect-square items-center justify-center rounded-full border-[3px] border-neo-black bg-edu-surface p-0.5 shadow-edu-lip-sm', EDU_FOCUS, growth.gained > 0 && !reduced && s.pulseOnce, className)}
      >
        <WordTreeArt tree={tree} fromPoints={fromPoints} label={stage} className="w-full" />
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
        {tree.dry > 0 && <span className="sr-only">{thirstyLabel(t, tree.dry)}</span>}
      </button>
      <WordGardenSheet open={garden} onOpenChange={setGarden} words={words} tree={tree} questHref={questHref} />
      {growth.stageUp && <TreeStageUp tree={tree} fromPoints={growth.fromPoints} onClose={growth.dismissStageUp} />}
    </>
  );
}
