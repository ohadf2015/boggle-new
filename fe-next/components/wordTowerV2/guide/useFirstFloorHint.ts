'use client';

import { useEffect, useState } from 'react';
import type { Phase } from '../useTowerRun';
import { findGuidePath } from './useGuidedFirstWord';

/** How long a brand-new player can sit on an empty first floor before a word lights up. */
export const FIRST_FLOOR_HINT_MS = 4500;

interface Args {
  dict: Set<string> | null;
  dictReady: boolean;
  wheel: string[];
  selectedCount: number;
  phase: Phase;
  /** Floors this run has landed. */
  floors: number;
  /** Floors standing, restored ones included. */
  towerFloors: number;
  /** The scripted first-word guide is already showing the way. */
  guideActive: boolean;
  /** Everyday words to prefer. */
  common?: readonly string[];
}

/** The same, once they have built something: long enough to think first. */
export const STUCK_HINT_MS = 12_000;

/**
 * Finding a word is where a turn stalls (16-30s a floor in play data). After a
 * quiet wait, light up a real word. A shuffle or any letter restarts the wait.
 */
export function useFirstFloorHint({ dict, dictReady, wheel, selectedCount, phase, floors, towerFloors, guideActive, common }: Args): number[] | null {
  const [hint, setHint] = useState<number[] | null>(null);
  const eligible = dictReady && phase === 'composing' && !guideActive;
  const waitMs = floors === 0 && towerFloors === 0 ? FIRST_FLOOR_HINT_MS : STUCK_HINT_MS;
  const wheelKey = wheel.join('');

  // A new set of letters or a hung block ends the old hint.
  useEffect(() => {
    setHint(null);
  }, [wheelKey, eligible]);

  useEffect(() => {
    if (!eligible || selectedCount > 0 || hint) return;
    const id = setTimeout(() => setHint(findGuidePath(wheel, dict, common)), waitMs);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligible, selectedCount, wheelKey, hint]);

  return eligible ? hint : null;
}
