'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { treeGrowth, type WordTree } from '@/lib/education/wordTree/wordTree';
import { readTreeSeen, writeTreeSeen } from '@/lib/education/wordTree/treeSeen';

interface Growth {
  ready: boolean;
  gained: number;
  fromPoints: number;
  stageUp: boolean;
}

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/**
 * Growth to animate on this surface: since the last time any surface showed the tree,
 * or since `before` (the quest's starting tree). The marker is written as soon as the
 * tree shows, so a stage-up celebrates once, wherever it is first seen.
 */
export function useTreeGrowth(userId: string | null | undefined, tree: WordTree | null, before?: WordTree | null) {
  const [growth, setGrowth] = useState<Growth>({ ready: false, gained: 0, fromPoints: 0, stageUp: false });
  const points = tree?.points;
  const stageIndex = tree?.stageIndex;
  const beforePoints = before?.points;
  const beforeStage = before?.stageIndex;
  // Strict Mode runs effects twice; the second run must not read the marker the first one just wrote.
  const measured = useRef<{ key: string; growth: Growth } | null>(null);

  useEffect(() => {
    if (!userId || points === undefined || stageIndex === undefined) return;
    const key = `${userId}:${points}:${stageIndex}:${beforePoints ?? ''}`;
    if (measured.current?.key === key) {
      setGrowth(measured.current.growth);
      return;
    }
    const seen = readTreeSeen(storage(), userId) ?? (beforePoints !== undefined && beforeStage !== undefined ? { points: beforePoints, stageIndex: beforeStage } : null);
    const fromSeen = treeGrowth(seen, { points, stageIndex } as WordTree);
    const gained = beforePoints !== undefined ? Math.max(0, points - beforePoints) : fromSeen.gained;
    const next = { ready: true, gained, fromPoints: points - gained, stageUp: fromSeen.stageUp };
    measured.current = { key, growth: next };
    setGrowth(next);
    // The highest stage ever reached: a tree that wilts and regrows celebrates each stage once.
    writeTreeSeen(storage(), userId, { points, stageIndex: Math.max(stageIndex, seen?.stageIndex ?? 0) });
  }, [userId, points, stageIndex, beforePoints, beforeStage]);

  const dismissStageUp = useCallback(() => {
    if (measured.current) measured.current = { ...measured.current, growth: { ...measured.current.growth, stageUp: false } };
    setGrowth((g) => ({ ...g, stageUp: false }));
  }, []);
  return { ...growth, dismissStageUp };
}
