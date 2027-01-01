'use client';

import { useEffect, useRef, useState } from 'react';
import { useShouldReduceMotion } from '@/contexts/AccessibilityContext';
import { lowEndMotion } from '@/lib/animation/variety';
import { getRuntimeDowngrade } from '@/lib/perf/runtimeTier';
import { decideDepth, type Board3dDecision, type BoardArm } from '@/lib/board3d/decide';

/** The address wins and is kept for the tab, so it survives the step from a link into its round. */
function readOverride(param: string): boolean | null {
  try {
    const key = `lc-${param}`;
    const asked = new URLSearchParams(window.location.search).get(param);
    if (asked === '1' || asked === '0') window.sessionStorage.setItem(key, asked);
    const kept = window.sessionStorage.getItem(key);
    return kept == null ? null : kept === '1';
  } catch {
    return null;
  }
}

/** Every sign the app already trusts: hardware hints, the grid's own low-end mark, frames that ran slow. */
const isWeak = () => lowEndMotion() || getRuntimeDowngrade() || document.documentElement.classList.contains('low-end-device');

interface Device {
  weak: boolean;
  override: boolean | null;
}

/** Until the phone has been looked at: today's board, as the server renders it. */
const UNREAD: Device = { weak: true, override: null };

export interface DepthRound extends Omit<Board3dDecision, 'arm'> {
  arm: BoardArm;
  slow: boolean;
}

export interface UseDepthRoundInput {
  /** `?param=1` / `?param=0` forces the look, for checking a release by eye. */
  param: string;
  /** Room or puzzle: a new key is a new round to record. */
  roundKey: string;
  arm: BoardArm | null;
  eligible: boolean;
  live: boolean;
  /** Called once per live round that is in the comparison, on both sides of it. */
  onRound: (round: DepthRound) => void;
}

/**
 * Whether this round is played on the 3D skin. Settled the moment the round goes live and
 * held until it ends, so a late switch never swaps the board under a finger.
 */
export function useDepthRound({ param, roundKey, arm: side, eligible, live, onRound }: UseDepthRoundInput): boolean {
  const reduced = useShouldReduceMotion();
  const [device, setDevice] = useState<Device | null>(null);
  // Read on mount (which may be mid-round, on a rejoin), then again between rounds: by then the frame rate is known.
  useEffect(() => {
    setDevice((was) => (was && live ? was : { weak: isWeak(), override: readOverride(param) }));
  }, [live, param]);

  const next = decideDepth({ arm: side, eligible, reduced, ...(device ?? UNREAD) });
  const held = useRef<Board3dDecision | null>(null);
  if (!live || !device) held.current = null;
  else held.current ??= next;
  const { arm, shown, why } = held.current ?? next;

  const report = useRef(onRound);
  report.current = onRound;
  useEffect(() => {
    if (!live || !device || !arm) return;
    report.current({ arm, shown, why, slow: getRuntimeDowngrade() });
  }, [live, device, arm, shown, why, roundKey]);

  return shown === '3d';
}
