'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { Droplet, Sprout } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { TREE_THRESHOLDS, type WordTree } from '@/lib/education/wordTree/wordTree';
import { cn } from '@/lib/utils';
import { WordTreeArt } from './WordTreeArt';
import { WordGardenSheet } from './WordGardenSheet';
import { TreeStageUp } from './TreeStageUp';
import { useTreeGrowth } from './useTreeGrowth';
import { useWordTree } from './useWordTree';
import { growingLabel, thirstyLabel } from './treeLabels';
import s from './wordTreeMotion.module.css';

/** Close to the next stage, the bar says how many words must grow one stage (one point each). */
export const NEAR_NEXT = 10;

const ratioAt = (tree: WordTree, points: number) => {
  const start = TREE_THRESHOLDS[tree.stageIndex];
  const end = TREE_THRESHOLDS[tree.stageIndex + 1];
  return end === undefined ? 1 : Math.min(1, Math.max(0, (points - start) / (end - start)));
};

export function TreeProgress({ tree, fromPoints }: { tree: WordTree; fromPoints: number }) {
  const { t } = useLanguage();
  const reduced = useEduReducedMotion();
  const [ratio, setRatio] = useState(() => (reduced ? tree.progress : ratioAt(tree, fromPoints)));
  useEffect(() => {
    const id = requestAnimationFrame(() => setRatio(tree.progress));
    return () => cancelAnimationFrame(id);
  }, [tree.progress]);
  const next = tree.next;
  const nextName = next ? t(`wordTree.stage.${next.stage}`, next.stage) : '';
  return (
    <div className="flex flex-col gap-1">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(tree.progress * 100)}
        aria-label={next ? t('wordTree.nextStage', 'Next: {stage}', { stage: nextName }) : t('wordTree.fullyGrown', 'Fully grown!')}
        className="h-4 overflow-hidden rounded-full border-[3px] border-edu-line bg-edu-surface"
      >
        <div
          data-testid="word-tree-bar"
          className={cn('h-full origin-left bg-neo-lime rtl:origin-right', !reduced && 'transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] delay-300')}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
      <p data-testid="word-tree-next" className="font-neo-body text-sm font-bold">
        {!next
          ? t('wordTree.fullyGrown', 'Fully grown!')
          : next.remaining < NEAR_NEXT
            ? t('wordTree.wordsToNext', 'Grow {count} words to reach {stage}', { count: next.remaining, stage: nextName })
            : t('wordTree.nextStage', 'Next: {stage}', { stage: nextName })}
      </p>
    </div>
  );
}

/** Profile hero: the tree, its stage, the bar to the next stage and how many words are growing. */
export function WordTreeCard({ userId, locale, className, style }: { userId: string; locale: string; className?: string; style?: CSSProperties }) {
  const { t } = useLanguage();
  const reduced = useEduReducedMotion();
  const { tree, words, failed, retry } = useWordTree(!!userId);
  const growth = useTreeGrowth(userId, tree);
  const [garden, setGarden] = useState(false);

  if (failed) {
    return (
      <section data-testid="word-tree-error" className={cn('flex flex-wrap items-center gap-3', className)} style={style}>
        <p role="alert" className="min-w-0 flex-1 font-neo-body text-base font-bold">{t('wordTree.loadError', "Couldn't load your word tree.")}</p>
        <button type="button" data-testid="word-tree-retry" onClick={retry} className={cn('edu-btn min-h-11 text-sm font-black', EDU_FOCUS)}>
          {t('wordTree.retry', 'Try again')}
        </button>
      </section>
    );
  }
  if (!tree) return <div data-testid="word-tree-card-pending" className={cn('h-44 motion-safe:animate-pulse', className)} style={style} />;
  const stage = t(`wordTree.stage.${tree.stage}`, tree.stage);
  const fromPoints = growth.ready ? growth.fromPoints : tree.points;

  return (
    <section data-testid="word-tree-card" aria-labelledby="word-tree-title" className={cn('flex items-center gap-4', className)} style={style}>
      <button type="button" onClick={() => setGarden(true)} className={cn('w-32 shrink-0 rounded-neo sm:w-40', EDU_FOCUS)} aria-label={t('wordTree.garden.open', 'Open your garden')}>
        <WordTreeArt tree={tree} fromPoints={growth.ready ? fromPoints : undefined} label={stage} className="w-full" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h2 id="word-tree-title" className="font-neo-display text-2xl font-black leading-tight">
          <span className="sr-only">{t('wordTree.title', 'Your word tree')}: </span>
          {stage}
        </h2>
        {growth.ready && <TreeProgress tree={tree} fromPoints={fromPoints} />}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-neo-black bg-neo-lime px-2 py-0.5 font-neo-body text-xs font-black text-neo-black">
            <Sprout aria-hidden className="size-3.5" strokeWidth={2.5} />
            {growingLabel(t, tree.growing)}
          </span>
          {growth.gained > 0 && (
            <span data-testid="word-tree-gained" className={cn('inline-flex items-center rounded-full border-2 border-neo-black bg-neo-yellow px-2 py-0.5 font-neo-body text-xs font-black text-neo-black', reduced ? s.fadeIn : s.popIn)} style={{ '--d': '500ms' } as CSSProperties}>
              {t('wordTree.sinceLast', '+{count} since last time', { count: growth.gained })}
            </span>
          )}
          {tree.dry > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-neo-black bg-neo-cyan px-2 py-0.5 font-neo-body text-xs font-black text-neo-black">
              <Droplet aria-hidden className="size-3.5 fill-neo-cream" strokeWidth={2.5} />
              {thirstyLabel(t, tree.dry)}
            </span>
          )}
        </div>
        <button type="button" data-testid="word-tree-open-garden" onClick={() => setGarden(true)} className={cn('edu-btn min-h-11 self-start whitespace-nowrap text-sm font-black', EDU_FOCUS)}>
          {t('wordTree.garden.open', 'Open your garden')}
        </button>
      </div>
      <WordGardenSheet open={garden} onOpenChange={setGarden} words={words} tree={tree} questHref={`/${locale}/student/quest`} />
      {growth.stageUp && <TreeStageUp tree={tree} fromPoints={fromPoints} onClose={growth.dismissStageUp} />}
    </section>
  );
}
