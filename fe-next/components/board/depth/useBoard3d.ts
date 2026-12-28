'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePostHogFlag } from '@/hooks/usePostHogFlag';
import { useShouldReduceMotion } from '@/contexts/AccessibilityContext';
import { lowEndMotion } from '@/lib/animation/variety';
import { getRuntimeDowngrade } from '@/lib/perf/runtimeTier';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { BOARD_3D_FLAG, decideBoard3d, type Board3dDecision } from '@/lib/board3d/decide';
import type { Board3dView } from './board3dContext';

const OVERRIDE_KEY = 'lc-board3d';

/** The address wins and is kept for the tab, so it survives the step from a room link into its round. */
function readOverride(): boolean | null {
  try {
    const asked = new URLSearchParams(window.location.search).get('board3d');
    if (asked === '1' || asked === '0') window.sessionStorage.setItem(OVERRIDE_KEY, asked);
    const kept = window.sessionStorage.getItem(OVERRIDE_KEY);
    return kept == null ? null : kept === '1';
  } catch {
    return null;
  }
}

export interface UseBoard3dInput {
  /** Room code; empty for a solo board, which only the override can turn 3D. */
  gameCode: string;
  eligible: boolean;
  live: boolean;
}

/**
 * Which board this round plays on. Settled the moment the round goes live and
 * held until it ends, so a late switch never swaps the board under a finger.
 */
export function useBoard3d({ gameCode, eligible, live }: UseBoard3dInput): Board3dView {
  const share = usePostHogFlag<string>(BOARD_3D_FLAG, 'off');
  const reduced = useShouldReduceMotion();
  const [device, setDevice] = useState<{ weak: boolean; override: boolean | null }>({ weak: true, override: null });
  // Between rounds only: `live` in the deps re-reads the measured frame rate for the next one.
  useEffect(() => {
    if (!live) setDevice({ weak: lowEndMotion() || getRuntimeDowngrade(), override: readOverride() });
  }, [live]);

  const next = decideBoard3d({ share, gameCode, eligible, reduced, ...device });
  const held = useRef<Board3dDecision | null>(null);
  if (!live) held.current = null;
  else held.current ??= next;
  const decision = held.current ?? next;

  const { arm, shown, why } = decision;
  useEffect(() => {
    if (!live || !arm) return;
    trackGrowthEvent('classic_board_round', { gameCode, arm, shown, why, slow: getRuntimeDowngrade() });
  }, [live, arm, shown, why, gameCode]);

  const on = shown === '3d';
  return useMemo(() => ({ on, live: on && live }), [on, live]);
}
