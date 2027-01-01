'use client';

import { useLayoutEffect, useRef } from 'react';
import styles from './wheel3d.module.css';

const HOP_MS = 620;
const FLY_MS = 320;

/** Where the word's lamp sits, seen from the middle of the word. */
function wayToLamp(from: HTMLElement): { x: number; y: number } | null {
  const lamp = document.querySelector('[data-testid="wheel-plate"] [data-fresh]');
  if (!lamp) return null;
  const a = from.getBoundingClientRect();
  const b = lamp.getBoundingClientRect();
  return { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2 };
}

/** A settled word as blocks: accepted ones hop and fly into their lamp on the rim, refused ones drop. */
export function StandingWord({ word, dir, state }: { word: string; dir: 'ltr' | 'rtl'; state: 'ok' | 'bad' }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (state !== 'ok' || !el || typeof el.animate !== 'function') return;
    const way = wayToLamp(el);
    if (!way) return;
    const flight = el.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${way.x}px, ${way.y}px) scale(0.12)`, opacity: 0.9, offset: 0.96 },
        { transform: `translate(${way.x}px, ${way.y}px) scale(0.05)`, opacity: 0 },
      ],
      { duration: FLY_MS, delay: HOP_MS, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' },
    );
    return () => flight.cancel();
  }, [state, word]);

  const letters = [...word];
  return (
    <span ref={ref} dir={dir} data-settled={state} className={styles.word} style={{ ['--n' as string]: letters.length }}>
      {letters.map((ch, i) => (
        <span key={`${i}-${ch}`} data-block={state} className={styles.block} style={{ ['--i' as string]: i }}>{ch}</span>
      ))}
    </span>
  );
}

/** "+N" standing over the word, in the same figures as the 3D Classic board. */
export function StandingPoints({ points, gold }: { points: number; gold: boolean }) {
  return <span data-testid="accepted-points" data-n={`+${points}`} data-gold={gold ? '' : undefined} className={styles.points}>+{points}</span>;
}
