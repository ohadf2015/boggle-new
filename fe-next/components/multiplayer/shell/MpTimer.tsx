'use client';

import { memo, useRef } from 'react';
import CircularTimer from '@/components/ui/CircularTimer';
import { reconcileTimerRing, type TimerRingState } from './timerResync';

export type MpTimerColor = 'lime' | 'pink' | 'cyan' | 'purple';

export interface ShellBadgeTimerProps {
  /** Server-authoritative seconds remaining. The single source of truth. */
  remainingTime: number;
  /** Total match duration in seconds — drives the ring's full-circle fill. */
  totalTime: number;
  /** Ring diameter in px. */
  size?: number;
  /** Per-mode ring color (classic=cyan, blast=lime, wheel-rush=pink, …). */
  colorFamily?: MpTimerColor;
  hideLabel?: boolean;
}

/**
 * The self-driven ring kept honest against the server: it sweeps on its own
 * RAF and is only re-seeded (a changed `timerKey`) when the server's
 * `remainingTime` drifts past tolerance — a reconnect resend or a throttled
 * tab. Never `components/CircularTimer.tsx` (its framer pulses repeat forever).
 */
function ShellBadgeTimerImpl({ remainingTime, totalTime, size = 80, colorFamily = 'cyan', hideLabel }: ShellBadgeTimerProps) {
  const stateRef = useRef<TimerRingState | null>(null);
  // Pure + idempotent: a Strict-Mode double render lands on the same state.
  stateRef.current = reconcileTimerRing(stateRef.current, remainingTime);
  const { key, remaining } = stateRef.current;
  return (
    <CircularTimer
      duration={totalTime}
      initialRemainingTime={remaining}
      timerKey={key}
      isPlaying
      size={size}
      colorFamily={colorFamily}
      hideLabel={hideLabel}
    />
  );
}

/** Ring-only timer (the desktop shell's badge). */
export const ShellBadgeTimer = memo(ShellBadgeTimerImpl);
ShellBadgeTimer.displayName = 'ShellBadgeTimer';

