'use client';

import { useEffect, useState } from 'react';
import { readGamesCompletedCount } from '@/utils/gamesCompletedCount';
import { GAMES_PLAYED_EVENT } from '@/utils/pushNotifications/types';
import { isHeavyGamePath } from '@/lib/perf/heavyGamePath';

export type ConsentAskTrigger = 'game_completed' | 'browsing';

export const BROWSING_ASK_VISIBLE_MS = 30_000;

/**
 * When to ask for cookies. Players are asked after their first finished game;
 * readers who never play (blog, tools, FAQ) are asked on a second page or after
 * 30s of visible time, so ad-carrying pages still get an answer. Game screens and
 * rounds never count as reading, or every new player would be asked mid-game.
 */
export function consentAskTrigger(input: {
  gamesCompleted: number;
  pageViews: number;
  visibleMs: number;
}): ConsentAskTrigger | null {
  if (input.gamesCompleted >= 1) return 'game_completed';
  if (input.pageViews >= 2 || input.visibleMs >= BROWSING_ASK_VISIBLE_MS) return 'browsing';
  return null;
}

// Module scope survives client navigation (the banner remounts between layouts); memory only, nothing stored.
const seenPaths = new Set<string>();
let visibleMs = 0;

export function resetConsentAskMomentForTests(): void {
  seenPaths.clear();
  visibleMs = 0;
}

export function useConsentAskTrigger(pathname: string, gameHoldsScreen = false): ConsentAskTrigger | null {
  const [trigger, setTrigger] = useState<ConsentAskTrigger | null>(null);

  useEffect(() => {
    const reading = !gameHoldsScreen && !isHeavyGamePath(pathname);
    if (pathname && reading) seenPaths.add(pathname);
    const evaluate = () =>
      consentAskTrigger({ gamesCompleted: readGamesCompletedCount(), pageViews: seenPaths.size, visibleMs });

    const first = evaluate();
    if (first) {
      setTrigger(first);
      return;
    }

    let startedAt: number | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = (next: ConsentAskTrigger | null) => {
      if (next) {
        stop();
        setTrigger(next);
      }
    };
    const pause = () => {
      if (startedAt !== null) visibleMs += Date.now() - startedAt;
      startedAt = null;
      if (timer) clearTimeout(timer);
      timer = undefined;
    };
    const resume = () => {
      if (!reading || startedAt !== null || document.visibilityState === 'hidden') return;
      startedAt = Date.now();
      timer = setTimeout(() => {
        pause();
        settle(evaluate());
      }, Math.max(0, BROWSING_ASK_VISIBLE_MS - visibleMs));
    };
    const onVisibility = () => (document.visibilityState === 'hidden' ? pause() : resume());
    const onGameFinished = () => settle(evaluate());
    function stop() {
      pause();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener(GAMES_PLAYED_EVENT, onGameFinished);
    }

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener(GAMES_PLAYED_EVENT, onGameFinished);
    resume();
    return stop;
  }, [pathname, gameHoldsScreen]);

  return trigger;
}
