'use client';
import { useEffect, useRef, useState } from 'react';
import type { RoomView } from '@/shared/v2/types';
import { SKINS } from '../stage/skins';
import { fill, useStrings } from '../strings';
import { buzz, sfx } from '../sound';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { foundHats, keepHat, openGift } from './gifts';
import { Icon } from './icons';
import { EmoteBar, GamePick, ReadyButton } from './Lounge';
import { Rate } from './Rate';
import { Trail } from './Trail';
import { PhotoPage, PrankLine, PrankPick } from './Prank';
import { bestOf, finaleOf, placeOf, resultLine } from './summary';

/** The winner lands at 2.3 seconds; the first page comes up once people have seen it. */
const WINNER_MS = 2300;
const PAGES_MS = 4600;
/** A prank that picks itself lands and is photographed within this long. */
const PHOTO_MS = 3000;

function usePast(startedAt: number, ms: number, clock: () => number): boolean {
  const [past, setPast] = useState(() => clock() - startedAt >= ms);
  useEffect(() => {
    const wait = ms - (clock() - startedAt);
    if (wait <= 0) return setPast(true);
    setPast(false);
    const id = setTimeout(() => setPast(true), wait);
    return () => clearTimeout(id);
  }, [startedAt, ms, clock]);
  return past;
}

/** Who won, once they have landed. */
export function FinaleHead({ view, room }: { view: RoomView; room: RoomApi }) {
  const t = useStrings();
  const landed = usePast(view.phase.startedAt, WINNER_MS, room.clock);
  const small = usePast(view.phase.startedAt, PAGES_MS, room.clock);
  const seat = view.seats.find((s) => s.id === finaleOf(view)?.order[0]);
  if (!seat || !landed) return null;
  return (
    <div className={css.sign} data-big={!small || undefined} data-win="">
      <h1 dir="auto">{seat.id === view.you ? t.youWin : fill(t.wins, { name: seat.name })}</h1>
      <p>{resultLine(t, view, seat.score)}</p>
    </div>
  );
}

/** Runs up to `to` in under a second. */
function CountUp({ to, text }: { to: number; text: (n: number) => string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(to);
    let raf = 0;
    let last = -1;
    const from = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - from) / 850);
      const v = Math.round(to * (1 - (1 - k) ** 3));
      if (v !== last) { setN(v); if (v % 7 === 0) sfx.points(Math.floor(k * 9)); }
      last = v;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{text(n)}</>;
}

const PAGES = ['mine', 'photo', 'awards', 'all'] as const;
type Page = (typeof PAGES)[number];

/** The end of a game in three small pages, with the rematch always in reach. First everybody sees the podium. */
export function FinalePanel({ view, room, onShare, photo, onSharePhoto }: { view: RoomView; room: RoomApi; onShare: () => Promise<void>; photo: string | null; onSharePhoto: () => Promise<void> }) {
  const t = useStrings();
  const landed = usePast(view.phase.startedAt, WINNER_MS, room.clock);
  const past = usePast(view.phase.startedAt, PAGES_MS, room.clock);
  // Nothing covers the podium until the prank has landed and the photo is taken.
  const late = usePast(view.prank?.until ?? 0, PHOTO_MS, room.clock);
  const open = past && (!view.prank || !!photo || late);
  const [page, setPage] = useState<Page>('mine');
  const [picking, setPicking] = useState(false);
  const mine = placeOf(view);
  const touched = useRef(false);
  // The photo comes up by itself, unless they are already reading something else.
  useEffect(() => { if (photo && !touched.current) setPage('photo'); }, [photo]);
  const has = { mine: !!mine, photo: !!photo, awards: true, all: true };
  const shown = has[page] ? page : 'awards';
  const picks = landed && view.prank?.by === view.you && !view.prank.kind;
  return (
    <div className={css.panel} data-finale="">
      <EmoteBar room={room} />
      {picks && <PrankPick view={view} room={room} />}
      {landed && <PrankLine view={view} />}
      {open && !picks && (
        <>
          <div className={css.tabs} role="tablist">
            {PAGES.filter((p) => has[p]).map((p) => (
              <button key={p} type="button" role="tab" aria-selected={shown === p} onClick={() => { sfx.boop(); touched.current = true; setPage(p); }}>{t.pages[p]}</button>
            ))}
          </div>
          <div className={css.page} key={shown} role="tabpanel">
            {shown === 'mine' && <Mine view={view} room={room} onShare={onShare} />}
            {shown === 'photo' && <PhotoPage photo={photo!} view={view} onShare={onSharePhoto} />}
            {shown === 'awards' && <Awards view={view} />}
            {shown === 'all' && <Everybody view={view} />}
          </div>
          {picking && <GamePick view={view} room={room} />}
        </>
      )}
      <ReadyButton view={view} room={room} again />
      {open && !picking && <button type="button" className={css.link} onClick={() => setPicking(true)}>{t.otherGame}</button>}
    </div>
  );
}

function Mine({ view, room, onShare }: { view: RoomView; room: RoomApi; onShare: () => Promise<void> }) {
  const t = useStrings();
  const [busy, setBusy] = useState(false);
  const p = placeOf(view)!;
  const best = bestOf(t, view, view.you);
  const missed = (view.blast ?? view.classic ?? view.hunt)?.finale?.best[view.you]?.missed;
  const run = view.blast?.run;
  return (
    <div className={css.mine}>
      {run && <Trail waves={run.waves} wave={run.wave} stars={run.stars} big />}
      <div className={css.place}>
        <b dir="ltr" style={{ ['--c' as string]: SKINS[p.me.look.color] }}>{p.place}<small>/{p.of}</small></b>
        <div>
          <strong><CountUp to={p.me.score} text={(n) => resultLine(t, view, n)} /></strong>
          <p>{p.above ? fill(p.gap === 0 ? t.tied : t.behind, { n: view.game === 'globe' ? fill(t.awardLine.tiles, { n: p.gap }) : fill(t.points, { n: p.gap }), name: p.above.name }) : t.onTop}</p>
        </div>
      </div>
      {best && (
        <div className={css.best}>
          <div>
            <p>{best.title}</p>
            <b dir="auto">{best.word}</b>
            <p dir="auto">{best.line}</p>
            {missed && <p className={css.missed}>{t.missed} <strong dir="auto">{missed}</strong></p>}
          </div>
          <button type="button" className={css.small} disabled={busy} onClick={() => { setBusy(true); void onShare().finally(() => setBusy(false)); }}>
            <Icon name="share" />{t.share}
          </button>
        </div>
      )}
      <Gift key={view.phase.startedAt} view={view} room={room} />
      <Rate key={view.game} game={view.game!} />
    </div>
  );
}

/** The box that was opened in this very finale stays open when they flip through the pages. */
let opened: { game: number; hat: number; rare: boolean } | null = null;

function Gift({ view, room }: { view: RoomView; room: RoomApi }) {
  const t = useStrings();
  const game = view.phase.startedAt;
  const [got, setGot] = useState(opened?.game === game ? opened : null);
  const me = view.seats.find((s) => s.id === view.you);
  const old = useRef(got !== null);
  const open = () => {
    if (!me) return;
    const gift = openGift(Math.random, me.look.hat, foundHats());
    opened = { game, ...gift };
    keepHat(gift.hat);
    room.dress(me.name, { ...me.look, hat: gift.hat });
    void room.act({ t: 'emote', e: gift.rare ? 'dance' : 'wow' });
    (gift.rare ? sfx.cheer : sfx.win)();
    buzz(gift.rare ? [20, 30, 20, 30, 90] : 30);
    setGot(opened);
  };
  if (!got) {
    return (
      <button type="button" className={css.gift} onClick={open}>
        <GiftBox /><span><b>{t.gift.title}</b>{t.gift.open}</span>
      </button>
    );
  }
  return (
    <p className={css.gift} data-open={old.current ? 'old' : 'new'} data-rare={got.rare || undefined} role="status">
      <Icon name="hat" /><span><b>{t.hats[got.hat]}</b>{got.rare ? t.gift.rare : t.gift.on}</span>
    </p>
  );
}

function GiftBox() {
  return (
    <svg viewBox="0 0 48 48" width="46" height="46" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 22h30v20H9z" fill="var(--pink)" />
      <path d="M6 14h36v9H6z" fill="var(--pink)" />
      <path d="M20.500 14h7v28h-7z" fill="var(--yellow)" />
      <path d="M24 14C10 14 13 3 18 5s6 9 6 9 1-7 6-9 8 9-6 9z" fill="var(--yellow)" />
    </svg>
  );
}

function Awards({ view }: { view: RoomView }) {
  const t = useStrings();
  const seat = (id?: string) => view.seats.find((s) => s.id === id);
  return (
    <ul className={css.awards}>
      {finaleOf(view)?.awards.map((a, i) => (
        <li key={a.kind} data-me={a.seat === view.you || undefined} style={{ ['--seat' as string]: SKINS[seat(a.seat)?.look.color ?? 7], animationDelay: `${i * 110}ms` }}>
          <p>{t.award[a.kind]}</p>
          <b dir="auto">{a.with ? `${seat(a.seat)?.name} + ${seat(a.with)?.name}` : seat(a.seat)?.name}</b>
          <span dir="auto">{a.word ?? fill(t.awardLine[a.kind as keyof typeof t.awardLine] ?? '{n}', { n: a.n ?? 0 })}</span>
        </li>
      ))}
    </ul>
  );
}

function Everybody({ view }: { view: RoomView }) {
  const t = useStrings();
  const order = finaleOf(view)?.order ?? [];
  return (
    <ol className={css.board} data-many={order.length > 5 || undefined} data-final="">
      {order.map((id, i) => {
        const s = view.seats.find((x) => x.id === id);
        return s && (
          <li key={id} data-me={id === view.you || undefined} style={{ animationDelay: `${i * 60}ms` }}>
            <i style={{ ['--c' as string]: SKINS[s.look.color] }}>{i + 1}</i>
            <b dir="auto">{s.name}</b>
            <span dir="auto">{bestOf(t, view, id)?.word ?? ''}</span>
            <strong>{resultLine(t, view, s.score)}</strong>
          </li>
        );
      })}
    </ol>
  );
}
