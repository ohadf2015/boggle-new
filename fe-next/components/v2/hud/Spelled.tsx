'use client';
import { useEffect, useRef } from 'react';
import { restoreFinal } from '@/shared/v2/letters';
import type { RoomView } from '@/shared/v2/types';
import type { Spelling } from '../stage/planet/Finger';
import { useStrings } from '../strings';
import css from '../v2.module.css';
import { readKey, type BoardKey } from './Keys';
import { learnKeys, useKnowsKeys } from './useKeys';

const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

/** The word under my finger, green as soon as it counts, and why it did not. */
export function SpelledWord({ view, spell, hint, keys = '' }: { view: RoomView; spell: Spelling; hint: string; keys?: string }) {
  const t = useStrings();
  const tip = useKnowsKeys() ? '' : keys;
  const letters = [...restoreFinal(spell.end === 'ok' ? '' : spell.letters)];
  // On the tower nobody can be faster than me: my own blocks moved.
  const why = spell.end === 'late' && view.blast ? t.blast.late : spell.end === 'longer' ? t.run.longer : spell.end && spell.end !== 'ok' ? t.globe.why[spell.end as keyof typeof t.globe.why] ?? t.why.other : '';
  return (
    <>
      <div className={css.word} data-ok={spell.good || undefined} data-shake={why ? true : undefined} dir={view.lang === 'he' ? 'rtl' : 'ltr'} style={{ ['--n' as string]: Math.max(7, letters.length) }}>
        {letters.map((c, i) => <span key={i} className={css.tile} style={{ ['--i' as string]: i }}>{c.toUpperCase()}</span>)}
      </div>
      <p className={css.say} role="status">{why || (letters.length ? (spell.tap ? t.tapAgain : '') : tip ? <><span className={css.touchHint}>{hint}</span><span className={css.keysHint}>{tip}</span></> : hint)}</p>
    </>
  );
}

/** A real keyboard spells words. Arrows turn what can be turned, and move a cursor everywhere else. */
export function useSpellKeys(view: RoomView, onKey: (k: BoardKey) => void, onSteer?: (x: number, y: number) => void): void {
  const on = useRef({ onKey, onSteer });
  useEffect(() => { on.current = { onKey, onSteer }; });
  const me = view.seats.find((s) => s.id === view.you);
  const playing = !!me && !me.waiting;
  useEffect(() => {
    if (!playing) return;
    const held = new Set<string>();
    let typed = false;
    const steer = () => {
      const sum = [...held].reduce(([x, y], k) => [x + ARROWS[k][0], y + ARROWS[k][1]], [0, 0]);
      on.current.onSteer?.(sum[0], sum[1]);
    };
    const key = (e: KeyboardEvent) => {
      if (ARROWS[e.key]) {
        e.preventDefault();
        if (!on.current.onSteer) return void (e.type === 'keydown' && on.current.onKey({ step: ARROWS[e.key] }));
        if (e.type === 'keydown') held.add(e.key);
        else held.delete(e.key);
        return steer();
      }
      const k = e.type === 'keydown' && (e.key === 'Escape' ? 'clear' : readKey(e, view.lang));
      if (!k || ((k === 'go' || e.key === ' ') && e.target instanceof HTMLElement && e.target.closest('button'))) return;
      e.preventDefault();
      if (k === 'go') { if (typed) learnKeys(); typed = false; } else typed = true;
      on.current.onKey(k);
    };
    // A window that loses the keyboard never hears the key go up.
    const letGo = () => { held.clear(); steer(); };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    window.addEventListener('blur', letGo);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
      window.removeEventListener('blur', letGo);
      letGo();
    };
  }, [playing, view.lang]);
}
