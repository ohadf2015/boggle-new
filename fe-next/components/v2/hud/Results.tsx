'use client';
import type { RoomView } from '@/shared/v2/types';
import { fill, useStrings } from '../strings';
import { SKINS } from '../stage/skins';
import css from '../v2.module.css';
import { rarityLine } from './summary';
import type { Show } from './useReveal';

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
          <div key={show.step} className={css.call} data-kind={beat.k} style={beat.k !== 'call' ? { ['--c' as string]: SKINS[view.seats.find((s) => s.id === beat.seats[0])?.look.color ?? 1] } : undefined}>
            <b dir="auto">{beat.word}</b>
            <span>{beat.k === 'call' ? fill(t.said, { n: beat.n }) : names(beat.seats)}</span>
            {(best || shared || (beat.k === 'out' && beat.seats.length > 1)) && <em>{best && !shared ? t.rarest : t.snap}</em>}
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
              <i style={{ ['--c' as string]: SKINS[s.look.color] }}>{i + 1}</i>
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
