'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { CelebrationBurst } from '@/components/education/motion/CelebrationBurst';
import type { WordTree } from '@/lib/education/wordTree/wordTree';
import { cn } from '@/lib/utils';
import { WordTreeArt } from './WordTreeArt';

/**
 * A new tree stage: once per stage, wherever it is first seen. Appears statically
 * (a full-screen opacity tween flashes on mobile Chromium); only the tree grows in.
 */
export function TreeStageUp({ tree, fromPoints, onClose }: { tree: WordTree; fromPoints: number; onClose: () => void }) {
  const { t } = useLanguage();
  const button = useRef<HTMLButtonElement>(null);
  const stage = t(`wordTree.stage.${tree.stage}`, tree.stage);

  useEffect(() => {
    button.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // On body: inside the dock or a zoomed hub row, a fixed overlay is caught by that layer's stacking and zoom.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tree-stage-up-title"
      data-testid="tree-stage-up"
      className="edu-rays-gold fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center"
    >
      <div className="relative w-64 max-w-[70vw] sm:w-80">
        <WordTreeArt tree={tree} fromPoints={fromPoints} label={stage} className="w-full" />
        <CelebrationBurst playing burstKey={`stage-${tree.stage}`} count={16} />
      </div>
      <h2 id="tree-stage-up-title" className="font-neo-display text-4xl font-black leading-tight">
        {t('wordTree.stageUp.title', 'Your tree grew!')}
      </h2>
      <p className="font-neo-display text-xl font-bold">{t('wordTree.stageUp.body', 'It is now a {stage}.', { stage })}</p>
      <button
        ref={button}
        type="button"
        data-testid="tree-stage-up-close"
        onClick={onClose}
        className={cn('edu-btn edu-btn-primary mt-2 min-h-14 w-full max-w-sm text-xl font-black', EDU_FOCUS)}
      >
        {t('wordTree.stageUp.continue', 'Keep growing')}
      </button>
    </div>,
    document.body,
  );
}
