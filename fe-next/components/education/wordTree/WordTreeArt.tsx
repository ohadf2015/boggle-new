'use client';

import type { CSSProperties } from 'react';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { TREE_STAGES, stageForPoints, type WordTree } from '@/lib/education/wordTree/wordTree';
import { cn } from '@/lib/utils';
import { SPRITE_ART, TREE_ART, treeSprites } from './treeArt';
import s from './wordTreeMotion.module.css';

const SPRITE_START_MS = 700;
const SPRITE_STEP_MS = 140;

/**
 * The student's tree: the stage art, their own leaves / flowers / golden fruit on
 * the crown and dry leaves for words that need water. With `fromPoints` it grows
 * from that tree: an older stage fades into the new one and the newest sprites pop
 * on one by one. It sways gently; under reduced motion nothing moves, it only fades.
 */
export function WordTreeArt({ tree, fromPoints, label, className }: { tree: WordTree; fromPoints?: number; label: string; className?: string }) {
  const reduced = useEduReducedMotion();
  const fromStage = fromPoints === undefined ? tree.stageIndex : stageForPoints(fromPoints);
  const stageChanged = fromStage < tree.stageIndex;
  const gained = fromPoints === undefined ? 0 : Math.max(0, tree.points - fromPoints);
  const sprites = treeSprites(tree);
  const crown = sprites.filter((p) => p.kind !== 'dry');
  const fresh = gained > 0 ? Math.min(crown.length, gained) : 0;
  const firstFresh = crown.length - fresh;
  const enter = reduced ? s.fadeIn : s.popIn;
  const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

  return (
    <div role="img" aria-label={label} data-testid="word-tree" data-stage={tree.stage} className={cn('relative aspect-[466/512]', className)}>
      <div className={cn('absolute inset-0', !reduced && s.sway)}>
        {stageChanged && (
          // eslint-disable-next-line @next/next/no-img-element -- static tree art
          <img src={TREE_ART[TREE_STAGES[fromStage]]} alt="" data-testid="word-tree-before" className={cn('absolute inset-0 size-full object-contain', s.fadeOut)} style={delay(300)} />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element -- static tree art */}
        <img
          src={TREE_ART[tree.stage]}
          alt=""
          className={cn('absolute inset-0 size-full object-contain', stageChanged && (reduced ? s.fadeIn : s.grow))}
          style={stageChanged ? delay(300) : undefined}
        />
        {sprites.map((p, i) => {
          const isFresh = p.kind !== 'dry' && i >= firstFresh && i < crown.length;
          return (
            // eslint-disable-next-line @next/next/no-img-element -- static sprite art
            <img
              key={`${p.kind}-${i}`}
              src={SPRITE_ART[p.kind]}
              alt=""
              data-testid={`word-tree-${p.kind}`}
              data-fresh={isFresh ? 'true' : undefined}
              className={cn('absolute w-[9%] -translate-x-1/2 -translate-y-1/2 object-contain', isFresh && enter)}
              style={{ left: `${p.x}%`, top: `${p.y}%`, rotate: `${p.turn}deg`, ...(isFresh ? delay(SPRITE_START_MS + (i - firstFresh) * SPRITE_STEP_MS) : null) }}
            />
          );
        })}
      </div>
    </div>
  );
}
