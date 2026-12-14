'use client';

import { useEffect, useState, type RefObject } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** How long the "Fresh board!" chip stays up. */
export const FRESH_BOARD_CUE_MS = 1100;

interface BlastFreshBoardCueProps {
  /** Bumps each time the server swaps in a new board (MP). 0 = none yet. */
  tick: number;
  boardRef: RefObject<HTMLElement | null>;
  t: (key: string, fallback?: string) => string | undefined;
}

/**
 * MP: when a spent board is replaced, the new one bounces in and a small chip
 * says so, so the swap reads as "next board, go!" instead of a hard snap.
 */
export function BlastFreshBoardCue({ tick, boardRef, t }: BlastFreshBoardCueProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [shownTick, setShownTick] = useState(0);

  useEffect(() => {
    if (!tick) return undefined;
    setShownTick(tick);
    const el = boardRef.current;
    if (el && !reducedMotion && typeof el.animate === 'function') {
      el.animate(
        [
          { transform: 'translateY(14px) scale(0.9)', opacity: 0.3 },
          { transform: 'translateY(-4px) scale(1.03)', opacity: 1, offset: 0.6 },
          { transform: 'translateY(0) scale(1)', opacity: 1 },
        ],
        { duration: 420, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' },
      );
    }
    const id = window.setTimeout(() => setShownTick(0), FRESH_BOARD_CUE_MS);
    return () => window.clearTimeout(id);
  }, [tick, boardRef, reducedMotion]);

  if (!shownTick) return null;
  return (
    <div
      key={shownTick}
      role="status"
      aria-live="polite"
      data-testid="blast-fresh-board-cue"
      className="pointer-events-none absolute left-1/2 top-3 z-50 -translate-x-1/2 animate-neo-pop rounded-neo border-3 border-neo-black bg-neo-cyan px-4 py-1.5 font-neo-display text-base font-black uppercase tracking-wide text-neo-navy shadow-hard"
    >
      {t('blast.freshBoard', '') ?? ''}
    </div>
  );
}
