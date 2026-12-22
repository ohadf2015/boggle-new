'use client';
import { useState } from 'react';
import type { RoomView } from '@/shared/v2/types';
import { fill, useStrings, type V2Strings } from '../strings';
import { SKINS } from '../stage/skins';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { percent } from './Globe';
import { EmoteBar, GamePick, ReadyButton } from './Lounge';
import { Icon } from './icons';
import type { Show } from './useReveal';

export const rarityLine = (t: V2Strings, n: number) => (n === 0 ? t.nobodyElse : n === 1 ? t.oneInCrowd : fill(t.inCrowd, { n }));

/** Top of the screen while the crowd goes home. */
export function RevealHud({ view, show }: { view: RoomView; show: Show }) {
  const t = useStrings();
  const reveal = view.rarest?.reveal;
  if (!reveal) return null;
  const { beat, left } = show;
  const names = (ids: string[]) => ids.map((id) => view.seats.find((s) => s.id === id)?.name).filter(Boolean).join(' + ');
  const last = beat?.k === 'last';
  const best = last && reveal.rows.some((r) => r.best);
  const shared = last && beat.seats.length > 1;
  return (
    <div className={css.reveal}>
      <p className={css.mini} dir="auto">{view.rarest?.clue?.text}</p>
      <div className={css.count} key={`n${show.step}`} aria-hidden="true">{left}</div>
      <p className={css.under}>{last ? rarityLine(t, beat.n) : beat ? t.stillIn : t.crowdHeard}</p>
      <div className={css.callBox} aria-live="polite">
        {beat && beat.k !== 'drain' && (
          <div key={show.step} className={css.call} data-kind={beat.k} style={beat.k !== 'call' ? { background: SKINS[view.seats.find((s) => s.id === beat.seats[0])?.look.color ?? 1] } : undefined}>
            <b dir="auto">{beat.word}</b>
            <span>{beat.k === 'call' ? fill(t.said, { n: beat.n }) : names(beat.seats)}</span>
            {(best || shared) && <em>{shared ? t.snap : t.rarest}</em>}
          </div>
        )}
      </div>
    </div>
  );
}
export function CrowdNote({ view }: { view: RoomView }) {
  const t = useStrings();
  const real = view.rarest?.reveal?.real ?? 0;
  return <p className={css.honest}>{real > 0 ? fill(t.estimateMixed, { n: real }) : t.estimate}</p>;
}

export function Standings({ view }: { view: RoomView }) {
  const t = useStrings();
  const rows = view.rarest?.reveal?.rows ?? [];
  const list = view.seats.filter((s) => !s.waiting).sort((a, b) => b.score - a.score);
  return (
    <div className={css.panel}>
      <h2 className={css.heading}>{t.soFar}</h2>
      <ol className={css.board} data-many={list.length > 5 || undefined}>
        {list.map((s, i) => {
          const row = rows.find((r) => r.seat === s.id);
          return (
            <li key={s.id} data-me={s.id === view.you || undefined} style={{ animationDelay: `${i * 70}ms` }}>
              <i style={{ background: SKINS[s.look.color] }}>{i + 1}</i>
              <b dir="auto">{s.name}</b>
              <span dir="auto">{row?.word || t.noWord}</span>
              <u dir="ltr">{row && row.points > 0 ? `+${row.points}` : ''}</u>
              <strong>{s.score}</strong>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function FinaleHead({ view }: { view: RoomView }) {
  const t = useStrings();
  const top = (view.rarest?.finale ?? view.globe?.finale)?.order[0];
  const seat = view.seats.find((s) => s.id === top);
  if (!seat) return null;
  return (
    <div className={css.sign} data-big="">
      <h1 dir="auto">{seat.id === view.you ? t.youWin : fill(t.wins, { name: seat.name })}</h1>
      <p>{view.globe ? fill(t.globe.ofWorld, { n: percent(seat.score) }) : fill(t.points, { n: seat.score })}</p>
    </div>
  );
}

/** Results and the next lobby in one: the floor stays open while people decide. */
export function FinalePanel({ view, room, onShare }: { view: RoomView; room: RoomApi; onShare: () => Promise<void> }) {
  const t = useStrings();
  const [busy, setBusy] = useState(false);
  const awards = (view.rarest?.finale ?? view.globe?.finale)?.awards;
  const nameOf = (id?: string) => view.seats.find((s) => s.id === id)?.name ?? '';
  const word = view.rarest?.finale?.best[view.you];
  const land = view.globe?.finale?.best[view.you];
  const mine = word
    ? { title: t.yourBest, big: word.word, line: rarityLine(t, word.n) }
    : land && { title: t.globe.yours, big: fill(t.globe.ofWorld, { n: percent(land.land) }), line: land.best ? fill(t.globe.yourLongest, { word: land.best }) : '' };
  return (
    <div className={css.panel}>
      <EmoteBar room={room} />
      {mine && (
        <div className={css.best}>
          <div>
            <p>{mine.title}</p>
            <b dir="auto" data-plain={land ? true : undefined}>{mine.big}</b>
            <p dir="auto">{mine.line}</p>
          </div>
          <button type="button" className={css.small} disabled={busy} onClick={() => { setBusy(true); void onShare().finally(() => setBusy(false)); }}>
            <Icon name="share" />{t.share}
          </button>
        </div>
      )}
      <ul className={css.awards}>
        {awards?.map((a) => (
          <li key={a.kind} style={{ background: SKINS[view.seats.find((s) => s.id === a.seat)?.look.color ?? 7] }}>
            <p>{t.award[a.kind]}</p>
            <b dir="auto">{a.with ? `${nameOf(a.seat)} + ${nameOf(a.with)}` : nameOf(a.seat)}</b>
            <span dir="auto">{a.word ?? fill(t.awardLine[a.kind as keyof typeof t.awardLine] ?? '{n}', { n: a.n ?? 0 })}</span>
          </li>
        ))}
      </ul>
      <GamePick view={view} room={room} />
      <ReadyButton view={view} room={room} again />
    </div>
  );
}
