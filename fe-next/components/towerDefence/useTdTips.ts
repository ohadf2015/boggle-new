'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Phase, TdState } from '@/shared/td/types';
import { safeLocalStorage } from './tdBoard';
import { TIPS, dueTip, tipDone, tipStore, type Tip } from './tdTips';

const MIN_SHOW_MS = 900;

/**
 * Shows one mini tutorial at a time, the first time its idea matters. A tip that appears mid-wave
 * pauses the game until the player acts on it or taps past it. Seen-state is written when shown.
 */
export function useTdTips(game: { current: TdState }, tick: unknown, phase: Phase, strikeReady: boolean, blocked: boolean) {
  const [store] = useState(() => tipStore(typeof window === 'undefined' ? null : safeLocalStorage()));
  const [tip, setTip] = useState<Tip | null>(null);
  const [off, setOff] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (off || blocked) {
      if (tip) setTip(null);
      return;
    }
    const s = game.current;
    if (tip) {
      if (tipDone(tip, s) && performance.now() - shownAt.current > MIN_SHOW_MS) setTip(null);
      return;
    }
    const next = dueTip(s, store.seen(), { strikeReady });
    if (!next) return;
    store.mark(next.id);
    shownAt.current = performance.now();
    setTip(next);
  }, [tick, tip, off, blocked, strikeReady, game, store]);

  const dismiss = useCallback(() => setTip(null), []);
  const skipAll = useCallback(() => {
    TIPS.forEach((id) => store.mark(id));
    setOff(true);
    setTip(null);
  }, [store]);
  const replay = useCallback(() => {
    store.reset();
    setOff(false);
    setTip(null);
  }, [store]);

  /** A tip holds the game while a wave is live, so reading it never costs a life. */
  const holds = !!tip && phase === 'wave';
  return { tip, dismiss, skipAll, replay, holds };
}
