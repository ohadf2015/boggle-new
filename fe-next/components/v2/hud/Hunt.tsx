'use client';
import { useEffect, useState } from 'react';
import { restoreFinal } from '@/shared/v2/letters';
import { DIG_MS, potAt } from '@/shared/v2/timing';
import type { RoomView } from '@/shared/v2/types';
import { SKINS } from '../stage/skins';
import type { Spelling } from '../stage/planet/Finger';
import { fill, useStrings } from '../strings';
import css from '../v2.module.css';
import type { BoardKey } from './Keys';
import { SpelledWord, useSpellKeys } from './Spelled';

/** What the secret pays, on the room's clock. Changes in steps a person can read. */
function usePot(startedAt: number, clock: () => number): number {
  const [pot, setPot] = useState(() => potAt(clock() - startedAt));
  useEffect(() => {
    const tell = () => setPot(potAt(clock() - startedAt));
    tell();
    const id = setInterval(tell, 1000);
    return () => clearInterval(id);
  }, [startedAt, clock]);
  return pot;
}

/** The secret as far as I dug it up: one box per letter. */
export function SecretRow({ view }: { view: RoomView }) {
  const t = useStrings();
  const { slots, mine } = view.hunt!;
  const { round, rounds } = view.phase;
  // Hebrew letters change shape at the end of a word, and a box in the middle of it never does.
  const last = slots.length - 1;
  const known = slots.filter(Boolean).length;
  return (
    <div className={css.secret}>
      <p className={css.mini}>{fill(t.hunt.round, { n: round, total: rounds })}</p>
      <div className={css.slots} role="img" aria-label={`${fill(t.hunt.slots, { n: slots.length })}. ${slots.map((c) => c || '?').join(' ')}`} dir={view.lang === 'he' ? 'rtl' : 'ltr'} data-all={!!mine || undefined} data-hot={(!mine && known >= last) || undefined}>
        {slots.map((c, i) => <span key={`${i}${c}`} data-on={c ? '' : undefined} style={{ ['--i' as string]: i }}>{(c && i === last ? restoreFinal(c) : c).toUpperCase()}</span>)}
      </div>
    </div>
  );
}

/** What I spell, and what the secret is worth right now. */
export function HuntPad({ view, spell, onKey, clock }: { view: RoomView; spell: Spelling; onKey: (k: BoardKey) => void; clock: () => number }) {
  const t = useStrings();
  const { mine, first, words } = view.hunt!;
  const pot = usePot(view.phase.startedAt, clock);
  useSpellKeys(view, onKey);
  const finder = !mine && first ? view.seats.find((s) => s.id === first) : null;
  return (
    <div className={css.answer} data-blast="">
      <SpelledWord view={view} spell={spell} keys={t.keys.tower} hint={words || mine ? '' : t.hunt.hint} />
      <div className={css.chips} data-hunt="">
        {mine
          ? <><b data-only="">{mine.first ? t.hunt.foundFirst : t.hunt.found} <span dir="ltr">{`\u2066+${mine.gain}\u2069`}</span></b><b>{t.hunt.wait}</b></>
          : <>{finder && <b data-double="" style={{ ['--c' as string]: SKINS[finder.look.color] }} dir="auto">{fill(t.hunt.other, { name: finder.name })}</b>}<b>{fill(t.hunt.worth, { n: first ? Math.round(pot / 2) : pot })}</b></>}
      </div>
    </div>
  );
}

/** Between two rounds: what it was, once the stones have spelled it, and who had it. */
export function SecretHead({ view, clock }: { view: RoomView; clock: () => number }) {
  const t = useStrings();
  const { startedAt } = view.phase;
  const reveal = view.hunt?.reveal;
  const after = 350 + (reveal?.path.length ?? 0) * 120;
  const [open, setOpen] = useState(() => clock() - startedAt >= after);
  useEffect(() => {
    const wait = Math.min(DIG_MS, after - (clock() - startedAt));
    if (wait <= 0) return setOpen(true);
    setOpen(false);
    const id = setTimeout(() => setOpen(true), wait);
    return () => clearTimeout(id);
  }, [startedAt, after, clock]);
  if (!reveal) return null;
  const [first, ...rest] = reveal.finders;
  const seat = (id?: string) => view.seats.find((s) => s.id === id);
  const seconds = (ms: number) => Math.max(1, Math.round(ms / 1000));
  return (
    <div className={css.reveal} data-only="">
      <p className={css.mini}>{t.hunt.was}</p>
      <div className={css.callBox} aria-live="polite">
        {open && (
          <div className={css.call} data-kind={first ? 'call' : 'last'} style={first ? { ['--c' as string]: SKINS[seat(first.seat)?.look.color ?? 1] } : undefined}>
            <b dir="auto">{reveal.word}</b>
            <em dir="auto">{first ? fill(t.hunt.by, { name: seat(first.seat)?.name ?? '', n: seconds(first.ms) }) : t.hunt.none}</em>
          </div>
        )}
      </div>
      {open && rest.length > 0 && (
        <ul className={css.also}>
          {rest.slice(0, 4).map((f) => <li key={f.seat} style={{ ['--c' as string]: SKINS[seat(f.seat)?.look.color ?? 1] }}><span dir="auto">{seat(f.seat)?.name}</span> <b dir="ltr">{`\u2066+${f.gain}\u2069`}</b></li>)}
        </ul>
      )}
    </div>
  );
}
