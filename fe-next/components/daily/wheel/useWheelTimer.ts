import { useEffect, useRef, useState } from 'react';

export interface WheelClock {
  timeLeft: () => number;
  subscribe: (listener: () => void) => () => void;
}

interface UseWheelTimerArgs {
  duration: number;
  running: boolean;
  onExpire: () => void;
  /** Each of the final nine seconds, once, and only the current one after a background gap. */
  onTick: (secondsLeft: number) => void;
  onWarning: () => void;
  /**
   * Server-owned clock (multiplayer): whole seconds left, or null while unknown. When given, the
   * hook runs no countdown of its own and only mirrors this value, with the same warning/tick/expire beats.
   */
  external?: number | null;
}

const TICK_MS = 250;
const WARNING_AT = 10;

/** Deadline-based countdown: a throttled background tab cannot gain time, and only subscribers re-render per second. */
export function useWheelTimer({ duration, running, onExpire, onTick, onWarning, external }: UseWheelTimerArgs) {
  const callbacks = useRef({ onExpire, onTick, onWarning });
  callbacks.current = { onExpire, onTick, onWarning };
  const serverOwned = external !== undefined;
  const state = useRef({ remainingMs: duration * 1000, shown: external ?? duration, warned: false, expired: false });
  const listeners = useRef(new Set<() => void>());
  const [clock] = useState<WheelClock>(() => ({
    timeLeft: () => state.current.shown,
    subscribe: (listener) => {
      listeners.current.add(listener);
      return () => { listeners.current.delete(listener); };
    },
  }));

  // One step of the shown second; returns true once the clock has expired.
  const show = (secs: number): boolean => {
    const s = state.current;
    if (secs === s.shown) return false;
    s.shown = secs;
    listeners.current.forEach(l => l());
    if (secs <= WARNING_AT && !s.warned) {
      s.warned = true;
      callbacks.current.onWarning();
    }
    if (secs <= 0) {
      s.expired = true;
      callbacks.current.onExpire();
      return true;
    }
    if (secs < WARNING_AT) callbacks.current.onTick(secs);
    return false;
  };
  const showRef = useRef(show);
  showRef.current = show;

  useEffect(() => {
    if (!serverOwned || external == null || state.current.expired) return;
    showRef.current(Math.max(0, Math.ceil(external)));
  }, [serverOwned, external]);

  useEffect(() => {
    const s = state.current;
    if (serverOwned || !running || s.expired) return;
    const deadline = Date.now() + s.remainingMs;
    let id: ReturnType<typeof setInterval> | null = null;
    const tick = () => {
      s.remainingMs = Math.max(0, deadline - Date.now());
      if (showRef.current(Math.ceil(s.remainingMs / 1000)) && id) clearInterval(id);
    };
    id = setInterval(tick, TICK_MS);
    return () => {
      if (id) clearInterval(id);
      if (!s.expired) s.remainingMs = Math.max(0, deadline - Date.now());
    };
  }, [running, serverOwned]);

  return { clock };
}
