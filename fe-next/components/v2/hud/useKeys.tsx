'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';

/** A key pressed at the buzzer was meant for the round that just ended. */
export const KEYS_WAIT_MS = 900;

/** Shortcuts outside a round. `key` answers true when it took the press. */
export function useKeys(key: (k: string) => boolean): void {
  const fn = useRef(key);
  useEffect(() => { fn.current = key; });
  useEffect(() => {
    const from = performance.now() + KEYS_WAIT_MS;
    const press = (e: KeyboardEvent) => {
      if (performance.now() < from || e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      // Enter on a focused button belongs to that button.
      if (e.target instanceof HTMLElement && e.target.closest(e.key === 'Enter' ? 'input,button,a' : 'input')) return;
      if (fn.current(e.key)) e.preventDefault();
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);
}

const KNOWN = 'lexiclash-v2-keys';
const news = new Set<() => void>();
const known = () => { try { return localStorage.getItem(KNOWN) === '1'; } catch { return false; } };

/** Somebody who typed a word and sent it needs no more telling. */
export function learnKeys(): void {
  if (known()) return;
  try { localStorage.setItem(KNOWN, '1'); } catch { return; }
  news.forEach((tell) => tell());
}

export const useKnowsKeys = () => useSyncExternalStore((tell) => { news.add(tell); return () => void news.delete(tell); }, known, () => true);
