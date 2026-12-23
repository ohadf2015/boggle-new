'use client';
import { useEffect, useRef, useState } from 'react';
import { RUSH_MS } from '@/shared/v2/timing';
import type { RoomView } from '@/shared/v2/types';
import type { Spelling } from '../stage/planet/Finger';
import { sfx } from '../sound';
import { fill, useStrings } from '../strings';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import type { BoardKey } from './Keys';
import { rivals } from './Prank';
import { CharmPick, RunLine } from './Run';
import { SpelledWord, useSpellKeys } from './Spelled';

/** What I spell on the tower, my streak, and whether points count double right now. */
export function BlastPad({ view, room, spell, onKey }: { view: RoomView; room: RoomApi; spell: Spelling; onKey: (k: BoardKey) => void }) {
  const t = useStrings();
  const blast = view.blast!;
  const { endsAt } = view.phase;
  const [, again] = useState(0);
  // Both ends of "double" are moments on the clock, not news from the room.
  useEffect(() => {
    const moments = [blast.doubleUntil, (endsAt ?? 0) - RUSH_MS].map((at) => at - room.clock()).filter((ms) => ms > 0);
    const timers = moments.map((ms) => setTimeout(() => again((n) => n + 1), ms + 30));
    return () => timers.forEach(clearTimeout);
  }, [blast.doubleUntil, endsAt, room]);
  useSpellKeys(view, onKey);
  const { hot } = blast;
  const mine = hot?.seat === view.you;
  const targets = mine ? rivals(view) : [];
  const aim = (seat: string) => { sfx.boop(); void room.act({ t: 'aim', seat }); };
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => { const s = targets[Number(e.key) - 1]; if (s) aim(s.id); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const holder = view.seats.find((s) => s.id === hot?.seat);
  const now = room.clock();
  const { run } = blast;
  if (run?.offer) return <CharmPick view={view} room={room} />;
  const twice = now < blast.doubleUntil || (!run && endsAt !== null && now >= endsAt - RUSH_MS);
  return (
    <div className={css.answer} data-blast="">
      <SpelledWord view={view} spell={spell} keys={mine ? '' : t.keys.tower} hint={mine ? t.blast.hot.mine : run ? (run.wave === 1 && run.moves === 7 ? t.blast.hint : '') : blast.streak > 1 || twice || blast.coming ? '' : t.blast.hint} />
      {run && <RunLine run={run} />}
      {mine ? (
        <div className={css.aims} role="group">
          {targets.map((s) => (
            <button key={s.id} type="button" aria-label={fill(t.blast.hot.pick, { name: s.name })} aria-pressed={hot.aim === s.id} style={{ ['--c' as string]: s.skin }} onClick={() => aim(s.id)}><span dir="auto">{s.name}</span><kbd aria-hidden="true">{targets.indexOf(s) + 1}</kbd></button>
          ))}
        </div>
      ) : <div className={css.chips}>
        {hot && holder && <b key={hot.seat + hot.aim} data-hot={hot.aim === view.you ? 'me' : ''}>{fill(hot.aim === view.you ? t.blast.hot.you : t.blast.hot.has, { name: holder.name })}</b>}
        {blast.streak > 1 && <b key={blast.streak} data-streak="">{fill(t.blast.streak, { n: blast.streak })}</b>}
        {twice && <b data-double="">{t.blast.double}</b>}
        {blast.coming > 0 && <b data-stones="">{fill(t.blast.coming, { n: blast.coming })}</b>}
      </div>}
    </div>
  );
}
