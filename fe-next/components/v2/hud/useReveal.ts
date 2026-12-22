'use client';
import { useEffect, useState } from 'react';
import type { Beat, Reveal } from '@/shared/v2/rarest/types';
import type { RoomView } from '@/shared/v2/types';
import { buzz, sfx } from '../sound';

export interface Show {
  /** People of the 1,000 still in. */
  left: number;
  /** The word being called right now. */
  beat: Beat | null;
  /** Seats whose word was already called. */
  called: ReadonlySet<string>;
  /** Counts up with every beat, to restart animations. */
  step: number;
}
const START: Show = { left: 1000, beat: null, called: new Set(), step: 0 };

/** Plays the reveal on the room's clock, so everybody sees each word fall at the same moment. */
export function useReveal(view: RoomView | null, clock: () => number, onBeat: (b: Beat, r: Reveal, late: boolean) => void): Show {
  const [show, setShow] = useState<Show>(START);
  const on = view?.phase.name === 'reveal';
  const startedAt = on ? view.phase.startedAt : 0;
  const reveal = on ? view.rarest?.reveal ?? null : null;
  const you = view?.you;

  useEffect(() => {
    if (!reveal || !startedAt) return;
    setShow(START);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const past = clock() - startedAt;
    let calls = 0;
    const play = (b: Beat, late: boolean) => {
      onBeat(b, reveal, late);
      setShow((s) => ({
        left: b.left,
        beat: b,
        called: 'seats' in b ? new Set([...s.called, ...b.seats]) : s.called,
        step: s.step + 1,
      }));
      if (late) return;
      if (b.k === 'call') sfx.call(calls++);
      else if (b.k === 'drain') sfx.roll(0.6);
      else if (b.k === 'out') {
        sfx.out();
        buzz(b.seats.includes(you ?? '') ? [60, 40, 90] : 25);
      } else {
        sfx.boom();
        sfx.win();
        buzz(b.seats.includes(you ?? '') ? [30, 40, 30, 40, 120] : 40);
      }
    };
    for (const b of reveal.beats) {
      const wait = b.at - past;
      if (wait < -400) play(b, true);
      else timers.push(setTimeout(() => play(b, false), Math.max(0, wait)));
    }
    return () => timers.forEach(clearTimeout);
    // The reveal of one round never changes, so its start time stands for all of it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt]);

  return on ? show : START;
}
