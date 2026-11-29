'use client';

import { useEffect, useRef } from 'react';

interface Options {
  /** A round is running (dealt, started, not over). */
  active: boolean;
  isPaused: boolean;
  setPaused: (paused: boolean) => void;
}

/** Holds the clock while the tab is hidden and resumes only a pause it made itself. */
export function usePauseWhileHidden({ active, isPaused, setPaused }: Options): void {
  const pausedByUs = useRef(false);
  const latest = useRef({ active, isPaused, setPaused });
  latest.current = { active, isPaused, setPaused };

  useEffect(() => {
    const onChange = () => {
      const { active: running, isPaused: paused, setPaused: set } = latest.current;
      if (document.visibilityState === 'hidden') {
        if (running && !paused) {
          pausedByUs.current = true;
          set(true);
        }
      } else if (pausedByUs.current) {
        pausedByUs.current = false;
        set(false);
      }
    };
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
}
