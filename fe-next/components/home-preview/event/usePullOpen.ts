'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';

export type PullVia = 'drag' | 'tap' | 'key';
export type PullStage = 'idle' | 'drag' | 'open' | 'leave';

const PAD = 5;
const OPEN_AT = 0.8;
const TAP_SLOP = 6;
export const AUTO_MS = 650;
export const CHEER_MS = 520;
export const WIPE_MS = 420;

interface PullOptions {
  /** Steps revealed along the pull (today's letters). */
  steps: number;
  /** -1 pulls right to left. */
  dir: 1 | -1;
  animate: boolean;
  /** A new step came into view while pulling. */
  onStep?: () => void;
  /** The pull is committed: fire once, before the cheer. */
  onCommit: (via: PullVia) => void;
  /** Leave the page. */
  onOpen: () => void;
}

/**
 * The pull tab: drag it across, or tap, click or press Enter and it travels by
 * itself. Past 80% it commits; short of that it springs back. With motion off
 * every way in opens at once.
 */
export function usePullOpen({ steps, dir, animate, onStep, onCommit, onOpen }: PullOptions) {
  const track = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ from: number; max: number; x: number; moved: boolean } | null>(null);
  const timers = useRef<number[]>([]);
  const shownRef = useRef(0);
  const done = useRef(false);
  const [shown, setShownState] = useState(0);
  const [stage, setStage] = useState<PullStage>('idle');

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const setShown = useCallback((n: number) => {
    if (n === shownRef.current) return;
    if (n > shownRef.current) onStep?.();
    shownRef.current = n;
    setShownState(n);
  }, [onStep]);

  const reach = () => (track.current && handle.current ? Math.max(0, track.current.clientWidth - handle.current.offsetWidth - PAD * 2 - 6) : 0);
  const place = (x: number, glide = '') => {
    const el = handle.current;
    if (!el) return;
    el.style.transition = glide;
    el.style.transform = `translateX(${dir * x}px)`;
  };

  const finish = (via: PullVia, max: number) => {
    if (done.current) return;
    done.current = true;
    setStage('open');
    place(max, 'transform 0.16s ease-out');
    setShown(steps);
    onCommit(via);
    if (!animate) return onOpen();
    later(() => setStage('leave'), CHEER_MS);
    later(onOpen, CHEER_MS + WIPE_MS);
  };

  const auto = (via: PullVia) => {
    if (done.current || stage === 'open' || stage === 'leave') return;
    const max = reach();
    if (!animate) return finish(via, max);
    setStage('open');
    place(max, `transform ${AUTO_MS}ms cubic-bezier(0.5, 0, 0.3, 1)`);
    for (let i = 1; i <= steps; i += 1) later(() => setShown(i), (AUTO_MS / Math.max(1, steps)) * i * 0.9);
    later(() => finish(via, max), AUTO_MS);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (stage !== 'idle') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { from: e.clientX, max: reach(), x: 0, moved: false };
    setStage('drag');
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const raw = (e.clientX - g.from) * dir;
    if (Math.abs(raw) > TAP_SLOP) g.moved = true;
    g.x = Math.min(g.max, Math.max(0, raw));
    place(g.x);
    setShown(g.max > 0 ? Math.min(steps, Math.floor((g.x / g.max) * steps + 0.4)) : 0);
  };
  const onPointerUp = () => {
    const g = drag.current;
    drag.current = null;
    if (!g) return;
    if (!g.moved) return auto('tap');
    if (g.max > 0 && g.x / g.max >= OPEN_AT) return finish('drag', g.max);
    place(0, 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)');
    setShown(0);
    setStage('idle');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    auto('key');
  };

  return { track, handle, shown, stage, open: auto, bind: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onKeyDown } };
}
