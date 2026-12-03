'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

export type LaunchVia = 'sling' | 'tap' | 'key';
export type LaunchStage = 'idle' | 'drag' | 'fly' | 'leave';

export const FLY_MS = 420;
export const WIPE_MS = 380;
/** The stretch eases out towards this many px, so the first few follow the finger 1:1 and the rest resist. */
const MAX_PX = 110;
const FULL_PX = 70;
const FIRE_AT = 0.4;
const TAP_SLOP = 6;
const TICKS = 5;

interface LaunchOptions {
  animate: boolean;
  /** Off while the day is cleared or still resolving. */
  enabled: boolean;
  /** The stretch crossed another notch. */
  onTick?: () => void;
  /** Committed: fires once, before the flight. */
  onCommit: (via: LaunchVia) => void;
  /** Leave the page. */
  onOpen: () => void;
}

/**
 * The launch: the mascot flies, the screen wipes, the page opens. A finger can
 * pull the mascot down and let go; a tap, a click or a key launches too. A
 * short pull springs back. With motion off every way in opens at once.
 * The stretch is written to `--py` / `--pull` on the root, so a drag never re-renders.
 */
export function useLaunch({ animate, enabled, onTick, onCommit, onOpen }: LaunchOptions) {
  const root = useRef<HTMLElement>(null);
  const grip = useRef<{ y: number; pull: number; ticks: number; moved: boolean } | null>(null);
  const timers = useRef<number[]>([]);
  const done = useRef(false);
  const opened = useRef(false);
  const [stage, setStage] = useState<LaunchStage>('idle');

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const paint = (py: number, pull: number) => {
    if (!animate || !root.current) return;
    root.current.style.setProperty('--py', `${py.toFixed(1)}px`);
    root.current.style.setProperty('--pull', String(Number(pull.toFixed(3))));
  };
  const open = () => {
    if (opened.current) return;
    opened.current = true;
    timers.current.forEach(clearTimeout);
    onOpen();
  };
  const launch = (via: LaunchVia) => {
    if (!enabled || done.current) return;
    done.current = true;
    onCommit(via);
    if (!animate) return open();
    setStage('fly');
    timers.current.push(window.setTimeout(() => setStage('leave'), FLY_MS), window.setTimeout(open, FLY_MS + WIPE_MS));
  };
  /** A touch anywhere during the flight goes straight in. */
  const skip = () => {
    if (done.current) open();
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (!enabled || done.current || e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    grip.current = { y: e.clientY, pull: 0, ticks: 0, moved: false };
    setStage('drag');
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const g = grip.current;
    if (!g) return;
    const dy = Math.max(0, e.clientY - g.y);
    if (Math.abs(e.clientY - g.y) > TAP_SLOP) g.moved = true;
    const py = MAX_PX * (1 - Math.exp(-dy / MAX_PX));
    g.pull = Math.min(1, py / FULL_PX);
    const ticks = Math.floor(g.pull * TICKS);
    if (ticks > g.ticks) onTick?.();
    g.ticks = ticks;
    paint(py, g.pull);
  };
  const onPointerUp = () => {
    const g = grip.current;
    grip.current = null;
    if (!g) return;
    if (!g.moved) {
      setStage('idle');
      return launch('tap');
    }
    if (g.pull >= FIRE_AT) return launch('sling');
    paint(0, 0);
    setStage('idle');
  };

  return { root, stage, launch, skip, bind: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } };
}
