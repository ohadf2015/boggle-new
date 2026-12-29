'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { COUNT_BEAT_MS, COUNT_LEAD_MS, RUSH_MS } from '@/shared/v2/timing';
import { TILES } from '@/shared/v2/globe/grid';
import { sideAt } from '@/shared/v2/globe/types';
import type { Fx, RoomView } from '@/shared/v2/types';
import { fill, useStrings } from '../strings';
import { SKINS } from '../stage/skins';
import type { Spelling } from '../stage/planet/Finger';
import type { RoomApi } from '../useRoom';
import { sfx } from '../sound';
import css from '../v2.module.css';
import type { BoardKey } from './Keys';
import { SpelledWord, useSpellKeys } from './Spelled';
import { HowTo } from './HowTo';
import { Icon } from './icons';
import { percent } from './summary';

/** What to do, while the globe or the tower gets ready. */
export function GameSign({ view }: { view: RoomView }) {
  const t = useStrings();
  return (
    <div className={css.sign} data-big="">
      <h1>{t.games[view.game]}</h1>
      <HowTo game={view.game} lang={view.lang} live />
    </div>
  );
}

/** Everybody's land or points as one band, most first. It also says who is winning without a word. */
export function LandBand({ view }: { view: RoomView }) {
  const list = view.seats.filter((s) => !s.waiting).sort((a, b) => b.score - a.score);
  return (
    <ol className={css.band}>
      {list.map((s) => (
        <li key={s.id} data-me={s.id === view.you || undefined} style={{ ['--c' as string]: SKINS[s.look.color], flexGrow: Math.max(6, s.score) }} aria-label={`${s.name} ${s.score}`}>
          {s.score}
        </li>
      ))}
    </ol>
  );
}

type Claim = Extract<Fx, { k: 'claim' }>;
type Pop = Extract<Fx, { k: 'pop' }>;
type Find = Extract<Fx, { k: 'find' }>;
/** Somebody else's word is news from this many letters on. */
const BIG_FIND = 6;
interface Shout { id: number; big: string; small: string; color: string }

/** Big words over the game when something happens to me. */
export function Shouts({ view, room }: { view: RoomView; room: RoomApi }) {
  const t = useStrings();
  const [shouts, setShouts] = useState<Shout[]>([]);
  const now = useRef(view);
  now.current = view;
  const count = useRef(0);
  const { onFx, clock } = room;
  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (ms: number, fn: () => void) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };
    const say = (s: Omit<Shout, 'id'>) => {
      const id = ++count.current;
      setShouts((all) => [...(now.current.game === 'globe' ? all.slice(-1) : []), { ...s, id }]);
      later(1500, () => setShouts((all) => all.filter((x) => x.id !== id)));
    };
    const heard = (f: Claim, me: string) => {
      const seat = now.current.seats.find((s) => s.id === f.id);
      if (!seat) return;
      if (f.id === me) {
        const extra = [f.payback ? t.globe.payback.hit : '', f.prize ? t.globe.prize[f.prize] : f.path.length > 4 ? t.globe.splash : '', f.stole ? fill(t.globe.stole, { n: f.stole }) : ''].filter(Boolean).join(' ');
        later(f.path.length * 75, () => say({ big: f.gain ? `+${f.gain}` : t.globe.held, small: extra, color: '#bfff00' }));
        return;
      }
      const g = now.current.globe;
      const mine = g ? [...f.path, ...f.more].filter((i) => g.sides[sideAt(g.own, i)] === me).length : 0;
      if (mine > 1) say({ big: `-${mine}`, small: `${seat.name}: ${f.word.toUpperCase()}`, color: SKINS[seat.look.color] });
    };
    const bomb = (f: Extract<Fx, { k: 'bomb' }>, me: string) => {
      const name = now.current.seats.find((s) => s.id === f.id)?.name ?? '';
      if (f.what !== 'blow') { if (f.id === me) say({ big: t.blast.hot.catch, small: '', color: '#ff9d5c' }); return; }
      if (f.id === me) say({ big: t.blast.boom, small: t.blast.hot.got, color: '#ff5cab' });
      else say({ big: f.from === me ? `+${f.gain}` : t.blast.boom, small: fill(t.blast.hot.hit, { name }), color: f.from === me ? '#bfff00' : '#ffd84d' });
    };
    const popped = (f: Pop, me: string) => {
      const seat = now.current.seats.find((s) => s.id === f.id);
      if (!seat) return;
      if (f.id !== me) {
        const n = (f.hit === me ? f.stones : 0) + (f.prize === 'storm' ? 3 : 0);
        if (n) say({ big: fill(t.blast.stones, { n }), small: `${seat.name}: ${f.word.toUpperCase()}`, color: SKINS[seat.look.color] });
        return;
      }
      const at = now.current.seats.find((s) => s.id === f.hit);
      const small = f.prize ? t.blast.prize[f.prize] : f.bomb ? t.blast.boom : at ? fill(t.blast.threw, { n: f.stones, name: at.name }) : '';
      later(f.ids.length * 45, () => say({ big: `+${f.gain}`, small, color: '#bfff00' }));
    };
    const found = (f: Find, me: string) => {
      const seat = now.current.seats.find((s) => s.id === f.id);
      if (f.id === me) later(f.n * 45, () => say({ big: `+${f.gain}`, small: f.gold ? t.classic.goldHit : '', color: f.gold ? '#ffd84d' : '#bfff00' }));
      else if (seat && f.n >= BIG_FIND) say({ big: fill(t.classic.bigFind, { n: f.n }), small: seat.name, color: SKINS[seat.look.color] });
    };
    const dug = (f: Extract<Fx, { k: 'dig' }>) => later(150 + f.n * 90, () => say({ big: `+${f.gain}`, small: f.hot ? fill(t.hunt.warm, { n: f.hot }) : '', color: f.hot ? '#ffd84d' : '#fff6e0' }));
    const treasure = (f: Extract<Fx, { k: 'treasure' }>, me: string) => {
      const seat = now.current.seats.find((s) => s.id === f.id);
      if (f.id === me) say({ big: `+${f.gain}`, small: f.first ? t.hunt.foundFirst : t.hunt.found, color: '#ffd84d' });
      else if (seat && f.first) say({ big: t.hunt.hurry, small: fill(t.hunt.other, { name: seat.name }), color: SKINS[seat.look.color] });
    };
    const off = onFx((list, me) => { for (const f of list) if (f.k === 'claim') heard(f, me); else if (f.k === 'pop') popped(f, me); else if (f.k === 'bomb') bomb(f, me); else if (f.k === 'find') found(f, me); else if (f.k === 'dig' && f.id === me) dug(f); else if (f.k === 'treasure') treasure(f, me); else if (f.k === 'wave' && f.id === me) wave(f); });
    const wave = (f: Extract<Fx, { k: 'wave' }>) => {
      const good = f.what === 'clear' || f.what === 'won';
      later(650, () => { (good ? sfx.cheer : sfx.no)(); if (f.what !== 'clear') say({ big: t.run.news[f.what], small: '', color: good ? '#bfff00' : '#ff5cab' }); });
    };
    // The last stretch is announced on this player's own clock, whenever they came in.
    const { endsAt } = now.current.phase;
    const wait = endsAt === null || now.current.game === 'run' || now.current.game === 'hunt' ? -1 : endsAt - RUSH_MS - clock();
    if (wait > 0) later(wait, () => { sfx.win(); say({ big: t.globe.rush, small: now.current.game === 'globe' ? t.globe.rushHow : t.blast.double, color: '#ffd84d' }); });
    return () => { off(); timers.forEach(clearTimeout); setShouts([]); };
  }, [onFx, clock, t]);
  // A new wave says what is different about it.
  const run = view.blast?.run;
  const [seen, setSeen] = useState(run?.wave ?? 0);
  const fresh = run && run.wave !== seen ? run : null;
  useEffect(() => {
    if (!fresh) return;
    if (fresh.kind === 'boss') sfx.boom();
    const id = setTimeout(() => setSeen(fresh.wave), 1900);
    return () => clearTimeout(id);
  }, [fresh]);
  return (
    <div className={css.shouts} aria-live="polite">
      {fresh && <p key={`w${fresh.wave}`} style={{ color: '#ffd84d' }}><b data-words="">{t.run.kinds[fresh.kind]}</b><span>{fresh.tricks.length ? fresh.tricks.map((k) => t.run.tricks[k]).join(' ') : t.run.kindHow[fresh.kind as 'gems']}</span></p>}
      {shouts.map((s) => (
        <p key={s.id} style={{ color: s.color }}><b dir="auto" data-words={/^[+-]?\d/.test(s.big) ? undefined : ''}>{s.big}</b>{s.small && <span>{s.small}</span>}</p>
      ))}
    </div>
  );
}

interface PadProps {
  view: RoomView;
  spell: Spelling;
  /** -1, 0 or 1 each way, for as long as an arrow is held. */
  onSteer: (x: number, y: number) => void;
  onKey: (k: BoardKey) => void;
  /** Turn this tile to the front. */
  onFace: (tile: number) => void;
  clock: () => number;
}

/** A tile of theirs, right beside my own land when there is one. */
function landOf(view: RoomView, id: string): number {
  const { own, sides } = view.globe!;
  const theirs = TILES.map((_, i) => i).filter((i) => sideAt(own, i) === sides.indexOf(id));
  return theirs.find((i) => TILES[i].near.some((n) => sideAt(own, n) === sides.indexOf(view.you))) ?? theirs[0] ?? 0;
}

/** What I spell, by finger or by keyboard, and the arrows that turn the globe. */
export function SpellPad({ view, spell, onSteer, onKey, onFace, clock }: PadProps) {
  const t = useStrings();
  const [turned, setTurned] = useState(false);
  const hint = !!view.globe?.hint;
  // The first hint is for somebody new; it goes away with their first word, and later ones mean stuck.
  const [first, setFirst] = useState<'before' | 'shown' | 'over'>('before');
  if (first === 'before' && hint) setFirst('shown');
  if (first === 'shown' && !hint) setFirst('over');
  useSpellKeys(view, onKey, onSteer);
  const grudge = view.globe?.grudge;
  const until = grudge?.until ?? 0;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const left = useMemo(() => `${Math.max(0, until - clock())}ms`, [until]);
  const me = view.seats.find((s) => s.id === view.you);
  if (!me || me.waiting) return <div className={css.panel}><p className={css.how}>{t.globe.nextGame}</p></div>;
  const foe = grudge && view.seats.find((s) => s.id === grudge.seat);
  const arrow = (x: number, icon: 'left' | 'right', label: string) => (
    <button type="button" className={css.arrow} aria-label={label}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); onSteer(x, 0); setTurned(true); }}
      onPointerUp={() => onSteer(0, 0)} onPointerCancel={() => onSteer(0, 0)} onLostPointerCapture={() => onSteer(0, 0)}
      onContextMenu={(e) => e.preventDefault()}>
      <Icon name={icon} />
    </button>
  );
  return (
    <div className={css.answer}>
      <SpelledWord view={view} spell={spell} keys={t.keys.globe} hint={hint ? (first === 'over' ? t.globe.hint : t.steps.globe[0]) : turned ? '' : t.globe.spin} />
      <div className={css.chips}>
        {foe && <button key={until} type="button" className={css.payback} onClick={() => onFace(landOf(view, foe.id))} style={{ ['--c' as string]: SKINS[foe.look.color], ['--left' as string]: left }}>{fill(t.globe.payback.chip, { name: foe.name })}</button>}
      </div>
      <div className={css.spin} dir="ltr">
        {arrow(-1, 'left', t.globe.left)}
        <button type="button" className={css.starBtn} disabled={view.globe?.star == null} onClick={() => view.globe?.star != null && onFace(view.globe.star)}><Icon name="star" /><span>{t.globe.toStar}</span></button>
        {arrow(1, 'right', t.globe.right)}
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
              <i style={{ ['--c' as string]: SKINS[seat?.look.color ?? 7] }}>{i + 1}</i>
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
