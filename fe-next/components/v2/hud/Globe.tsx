'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { restoreFinal } from '@/shared/v2/letters';
import { COUNT_BEAT_MS, COUNT_LEAD_MS } from '@/shared/v2/timing';
import { sideAt } from '@/shared/v2/globe/types';
import type { Fx, RoomView } from '@/shared/v2/types';
import { TILE_COUNT } from '@/shared/v2/globe/grid';
import { fill, useStrings } from '../strings';
import { SKINS } from '../stage/skins';
import type { Spelling } from '../stage/planet/Finger';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { Icon } from './icons';

export const percent = (land: number) => Math.round((land / TILE_COUNT) * 100);

/** What to do, while the globe turns to your own patch of land. */
export function GlobeSign() {
  const t = useStrings();
  return (
    <div className={css.sign} data-big="">
      <h1>{t.games.globe}</h1>
      <p>{t.globe.how}</p>
    </div>
  );
}

/** Everybody's land as one band, most first. It also says who is winning without a word. */
export function LandBand({ view }: { view: RoomView }) {
  const list = view.seats.filter((s) => !s.waiting).sort((a, b) => b.score - a.score);
  return (
    <ol className={css.band}>
      {list.map((s) => (
        <li key={s.id} data-me={s.id === view.you || undefined} style={{ background: SKINS[s.look.color], flexGrow: Math.max(6, s.score) }} aria-label={`${s.name} ${s.score}`}>
          {s.score}
        </li>
      ))}
    </ol>
  );
}

type Claim = Extract<Fx, { k: 'claim' }>;
interface Shout { id: number; big: string; small: string; color: string }

/** Big words over the globe when land changes hands. */
export function Shouts({ view, room }: { view: RoomView; room: RoomApi }) {
  const t = useStrings();
  const [shouts, setShouts] = useState<Shout[]>([]);
  const now = useRef(view);
  now.current = view;
  const { onFx } = room;
  useEffect(() => {
    let n = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (ms: number, fn: () => void) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };
    const say = (s: Omit<Shout, 'id'>) => {
      const id = ++n;
      setShouts((all) => [...all.slice(-1), { ...s, id }]);
      later(1500, () => setShouts((all) => all.filter((x) => x.id !== id)));
    };
    const heard = (f: Claim, me: string) => {
      const seat = now.current.seats.find((s) => s.id === f.id);
      if (!seat) return;
      if (f.id === me) {
        const extra = [f.star ? t.globe.starred : f.path.length > 4 ? t.globe.splash : '', f.stole ? fill(t.globe.stole, { n: f.stole }) : ''].filter(Boolean).join(' ');
        later(f.path.length * 75, () => say({ big: f.gain ? `+${f.gain}` : t.globe.held, small: extra, color: '#bfff00' }));
        return;
      }
      const g = now.current.globe;
      const mine = g ? [...f.path, ...f.more].filter((i) => g.sides[sideAt(g.own, i)] === me).length : 0;
      if (mine > 1) say({ big: `-${mine}`, small: `${seat.name}: ${f.word.toUpperCase()}`, color: SKINS[seat.look.color] });
    };
    const off = onFx((list, me) => { for (const f of list) if (f.k === 'claim') heard(f, me); });
    return () => { off(); timers.forEach(clearTimeout); };
  }, [onFx, t]);
  return (
    <div className={css.shouts} aria-live="polite">
      {shouts.map((s) => (
        <p key={s.id} style={{ color: s.color }}><b dir="ltr">{s.big}</b>{s.small && <span>{s.small}</span>}</p>
      ))}
    </div>
  );
}

interface PadProps {
  view: RoomView;
  spell: Spelling;
  onSpin: (dx: number, dy: number) => void;
  onStar: () => void;
}

/** What my finger spells, and the strip that turns the globe. */
export function SpellPad({ view, spell, onSpin, onStar }: PadProps) {
  const t = useStrings();
  const [spun, setSpun] = useState(false);
  const from = useRef<{ x: number; y: number } | null>(null);
  const me = view.seats.find((s) => s.id === view.you);
  if (!me || me.waiting) return <div className={css.panel}><p className={css.how}>{t.globe.nextGame}</p></div>;
  const word = spell.end === undefined ? spell.letters : spell.end === 'ok' ? '' : spell.letters;
  const letters = [...restoreFinal(word)];
  const why = spell.end && spell.end !== 'ok' ? t.globe.why[spell.end as keyof typeof t.globe.why] ?? t.why.other : '';
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      from.current = { x: e.clientX, y: e.clientY };
      return;
    }
    if (e.type !== 'pointermove') {
      from.current = null;
      return;
    }
    if (!from.current) return;
    onSpin(e.clientX - from.current.x, e.clientY - from.current.y);
    from.current = { x: e.clientX, y: e.clientY };
    setSpun(true);
  };
  return (
    <div className={css.answer}>
      <div className={css.word} data-ok={spell.good || undefined} data-shake={why ? true : undefined} dir={view.lang === 'he' ? 'rtl' : 'ltr'} style={{ ['--n' as string]: Math.max(7, letters.length) }}>
        {letters.map((c, i) => <span key={i} className={css.tile}>{c.toUpperCase()}</span>)}
      </div>
      <p className={css.say} role="status">{why || (!letters.length && view.globe?.hint ? t.globe.hint : '')}</p>
      <div className={css.spin}>
        <div className={css.spinPad} onPointerDown={drag} onPointerMove={drag} onPointerUp={drag} onPointerCancel={drag} aria-label={t.globe.spin}>
          <Icon name="left" />
          <span data-off={spun || undefined}>{t.globe.spin}</span>
          <Icon name="right" />
        </div>
        <button type="button" className={css.starBtn} disabled={view.globe?.star == null} onClick={onStar}><Icon name="star" /><span>{t.globe.toStar}</span></button>
      </div>
    </div>
  );
}

/** The count: one player after the other, least land first, in step with the globe behind it. */
export function CountPanel({ view, clock }: { view: RoomView; clock: () => number }) {
  const t = useStrings();
  const rows = view.globe?.count ?? [];
  const { startedAt } = view.phase;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const past = clock() - startedAt;
    setShown(Math.max(0, Math.floor((past - COUNT_LEAD_MS) / COUNT_BEAT_MS) + 1));
    const timers = rows.flatMap((_, i) => {
      const wait = COUNT_LEAD_MS + i * COUNT_BEAT_MS - past;
      return wait > 0 ? [setTimeout(() => setShown(i + 1), wait)] : [];
    });
    return () => timers.forEach(clearTimeout);
    // The count of one game never changes, so its start time stands for all of it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt]);
  return (
    <div className={css.panel}>
      <h2 className={css.heading}>{t.globe.counting}</h2>
      <ol className={css.board} data-many={rows.length > 5 || undefined} data-count="">
        {[...rows].reverse().map((r, i) => {
          const seat = view.seats.find((s) => s.id === r.seat);
          const on = rows.length - i <= shown;
          return (
            <li key={r.seat} data-me={r.seat === view.you || undefined} data-hidden={!on || undefined}>
              <i style={{ background: SKINS[seat?.look.color ?? 7] }}>{i + 1}</i>
              <b dir="auto">{on ? seat?.name : ''}</b>
              <span dir="auto">{on ? r.best || t.noWord : ''}</span>
              <strong dir="ltr">{on ? `${percent(r.land)}%` : ''}</strong>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
