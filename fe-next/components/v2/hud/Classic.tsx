'use client';
import { useEffect, useState } from 'react';
import { RUSH_MS } from '@/shared/v2/timing';
import type { RoomView } from '@/shared/v2/types';
import type { Spelling } from '../stage/planet/Finger';
import { SKINS } from '../stage/skins';
import { fill, useStrings } from '../strings';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { Icon } from './icons';
import type { BoardKey } from './Keys';
import { SpelledWord, useSpellKeys } from './Spelled';

interface PadProps { view: RoomView; room: RoomApi; spell: Spelling; onKey: (k: BoardKey) => void; onTurn: () => void }

/** What I spell, the words I have, and the button that turns the table. */
export function FindPad({ view, room, spell, onKey, onTurn }: PadProps) {
  const t = useStrings();
  const { found, streak } = view.classic!;
  const { endsAt } = view.phase;
  const [, again] = useState(0);
  // "Double" starts at a moment on the clock, not with news from the room.
  useEffect(() => {
    const wait = (endsAt ?? 0) - RUSH_MS - room.clock();
    if (wait <= 0) return;
    const id = setTimeout(() => again((n) => n + 1), wait + 30);
    return () => clearTimeout(id);
  }, [endsAt, room]);
  useSpellKeys(view, onKey);
  const twice = endsAt !== null && room.clock() >= endsAt - RUSH_MS;
  const alone = found.filter((f) => f.only).length;
  const rivals = view.seats.filter((s) => !s.waiting).length > 1;
  return (
    <div className={css.answer} data-blast="">
      <SpelledWord view={view} spell={spell} keys={t.keys.tower} hint={found.length ? '' : t.blast.hint} />
      <div className={css.finds}>
        <button type="button" className={css.turnBtn} aria-label={t.classic.turn} title={t.classic.turn} onClick={onTurn}><Icon name="turn" /></button>
        {found.length ? (
          <ul aria-label={fill(t.awardLine.busy, { n: found.length })}>
            {found.map((f) => <li key={f.word} data-only={(rivals && f.only) || undefined} dir="auto">{f.word}<b dir="ltr">{f.gain}</b></li>)}
          </ul>
        ) : <p>{t.classic.turnHint}</p>}
      </div>
      <div className={css.chips}>
        {streak > 1 && <b key={streak} data-streak="">{fill(t.blast.streak, { n: streak })}</b>}
        {twice && <b data-double="">{t.blast.double}</b>}
        {rivals && alone > 0 && !twice && <b key={`o${alone}`} data-only="">{fill(t.classic.onlySoFar, { n: alone })}</b>}
      </div>
    </div>
  );
}

/** The ending: whose words nobody else had, one player at a time, in step with the table below. */
export function OnlyHead({ view, clock }: { view: RoomView; clock: () => number }) {
  const t = useStrings();
  const { startedAt } = view.phase;
  const reveal = view.classic?.reveal;
  const steps = [...(reveal?.beats ?? []).map((b) => b.at), ...(reveal?.missed ? [reveal.missed.at] : [])];
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const past = clock() - startedAt;
    setShown(steps.filter((at) => at <= past).length);
    const timers = steps.flatMap((at, i) => (at > past ? [setTimeout(() => setShown(i + 1), at - past)] : []));
    return () => timers.forEach(clearTimeout);
    // The ending of one game never changes, so its start time stands for all of it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt]);
  const beat = reveal?.beats[shown - 1];
  const step = beat ?? (shown > 0 ? reveal?.missed : null);
  const seat = beat && view.seats.find((s) => s.id === beat.seat);
  return (
    <div className={css.reveal} data-only="">
      <p className={css.mini}>{beat || (!step && reveal?.beats.length) ? t.classic.onlyTitle : t.classic.nobody}</p>
      <div className={css.callBox} aria-live="polite">
        {step && (
          <div key={shown} className={css.call} data-kind={beat ? 'call' : 'last'} style={seat ? { ['--c' as string]: SKINS[seat.look.color] } : undefined}>
            {beat && <span dir="auto">{seat?.name}</span>}
            <b dir="auto">{step.word}</b>
            {beat && <em>{fill(t.classic.onlyLine, { n: beat.n, points: beat.bonus })}</em>}
          </div>
        )}
      </div>
    </div>
  );
}
