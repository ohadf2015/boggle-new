'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { jitter, sign } from '@/lib/animation/variety';
import styles from './lobby.module.css';

/** Seeded from the seat id, so a seat keeps its tilt and bob phase across re-renders and hydration. */
function seatRand(id: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h >>>= 0) % 10000) / 10000;
  };
}

export function seatMotionStyle(id: string): CSSProperties {
  const rand = seatRand(id);
  return {
    '--seat-tilt': `${(sign(rand) * jitter(7, 3, rand)).toFixed(1)}deg`,
    '--bob-delay': `-${(rand() * 2.4).toFixed(2)}s`,
  } as CSSProperties;
}

/** Ids that were not seated when the roster mounted: the ones that just walked in. */
export function useArrivals(ids: string[]): Set<string> {
  const first = useRef<Set<string> | null>(null);
  if (first.current === null) first.current = new Set(ids);
  const seen = first.current;
  return new Set(ids.filter((id) => !seen.has(id)));
}

/**
 * The roster's live line for screen readers: "Alex joined", "Bea left".
 * Silent at mount (the room as it was is not news).
 */
export function useRosterAnnouncer(names: string[], t: (key: string, params?: Record<string, string | number>) => string): string {
  const prev = useRef<string[] | null>(null);
  const latest = useRef({ names, t });
  latest.current = { names, t };
  const [message, setMessage] = useState('');
  const key = names.join('\u0000');
  useEffect(() => {
    const { names: now, t: tr } = latest.current;
    const before = prev.current;
    prev.current = now;
    if (!before) return;
    const parts = [
      ...now.filter((n) => !before.includes(n)).map((name) => tr('mpUi.lobby.playerJoined', { name })),
      ...before.filter((n) => !now.includes(n)).map((name) => tr('mpUi.lobby.playerLeft', { name })),
    ];
    if (parts.length > 0) setMessage(parts.join('. '));
  }, [key]);
  return message;
}

const SPARKS = [0, 60, 120, 180, 240, 300];

/** One-shot confetti ring around a seat that just filled. Callers skip it under reduced motion. */
export function JoinBurst() {
  return (
    <span data-testid="join-burst" aria-hidden="true" className="pointer-events-none absolute inset-0">
      {SPARKS.map((deg, i) => (
        <i
          key={deg}
          className={styles.spark}
          style={{ '--spark-angle': `${deg}deg`, '--spark-tone': `var(--neo-${['lime', 'pink', 'cyan', 'yellow'][i % 4]})` } as CSSProperties}
        />
      ))}
    </span>
  );
}
