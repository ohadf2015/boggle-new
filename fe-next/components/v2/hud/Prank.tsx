'use client';
import { useState } from 'react';
import { PRANKS, type Prank } from '@/shared/v2/prank';
import type { RoomView } from '@/shared/v2/types';
import { SKINS } from '../stage/skins';
import { fill, useStrings } from '../strings';
import { sfx } from '../sound';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { Icon } from './icons';
import { useKeys } from './useKeys';

const nameOf = (view: RoomView, id?: string) => view.seats.find((s) => s.id === id)?.name ?? '';

/** Four pranks for whoever came last. */
export function PrankPick({ view, room }: { view: RoomView; room: RoomApi }) {
  const t = useStrings();
  const [sent, setSent] = useState(false);
  const pick = (kind: Prank) => { sfx.boop(); setSent(true); void room.act({ t: 'prank', kind }); };
  useKeys((k) => { const kind = PRANKS[Number(k) - 1]; if (kind && !sent) pick(kind); return !!kind; });
  return (
    <div className={css.prank} role="group" aria-label={t.prank.title}>
      <h2>{t.prank.title}</h2>
      <p dir="auto">{fill(t.prank.how, { name: nameOf(view, view.prank?.on) })}</p>
      <div>
        {PRANKS.map((kind) => (
          <button key={kind} type="button" disabled={sent} onClick={() => pick(kind)}>
            <PrankArt kind={kind} />{t.prank.kinds[kind]}<kbd aria-hidden="true">{PRANKS.indexOf(kind) + 1}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Everybody else knows something is coming. */
export function PrankLine({ view }: { view: RoomView }) {
  const t = useStrings();
  const { prank } = view;
  if (!prank || prank.kind || prank.by === view.you) return null;
  return <p className={css.prankLine} role="status" dir="auto">{prank.on === view.you ? t.prank.me : fill(t.prank.wait, { name: nameOf(view, prank.on) })}</p>;
}

/** The group photo, prank and all. */
export function PhotoPage({ photo, view, onShare }: { photo: string; view: RoomView; onShare: () => Promise<void> }) {
  const t = useStrings();
  const [busy, setBusy] = useState(false);
  const caption = fill(t.prank.caption, { name: nameOf(view, view.prank?.on), last: nameOf(view, view.prank?.by) });
  return (
    <div className={css.photo}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn in this tab a moment ago */}
      <img src={photo} alt={caption} />
      <p dir="auto">{caption}</p>
      <button type="button" className={css.small} disabled={busy} onClick={() => { setBusy(true); void onShare().finally(() => setBusy(false)); }}><Icon name="share" />{t.share}</button>
    </div>
  );
}

function PrankArt({ kind }: { kind: Prank }) {
  return (
    <svg viewBox="0 0 48 48" width="50" height="50" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" fill="none" aria-hidden="true">
      {kind === 'pie' && <><path d="M7 27h34l-5 13H12z" fill="#ffb066" /><path d="M6 27c0-6 6-5 7-9 2-6 8-3 11-8 3 5 9 2 11 8 1 4 7 3 7 9z" fill="#fff6e0" /><circle cx="24" cy="9" r="4" fill="#ff3d5a" /></>}
      {kind === 'tash' && <><circle cx="15" cy="17" r="8" fill="#d8f6ff" /><circle cx="33" cy="17" r="8" fill="#d8f6ff" /><path d="M23 17h2M24 30c-3-4-9-2-11 2-2 3-5 3-8 1 2 7 14 8 19 2 5 6 17 5 19-2-3 2-6 2-8-1-2-4-8-6-11-2z" fill="#7a4326" /></>}
      {kind === 'slime' && <path d="M5 8h38v14c0 5-6 5-6 0 0-3-5-3-5 0v14c0 6-7 6-7 0v-9c0-4-6-4-6 0v5c0 5-7 5-7 0V22c0-4-7-4-7-1z" fill="#8be04a" />}
      {kind === 'duck' && <><path d="M8 27c4 3 8 1 10-1-5-4-5-16 6-16 9 0 12 8 8 14 6 0 10 4 9 9-1 7-9 8-17 8S7 38 8 27z" fill="#ffd84d" /><path d="M33 16l9 2-9 4z" fill="#ff8a3d" /><path d="M26 16v.1" strokeWidth="4.500" /></>}
    </svg>
  );
}

/** A quick white flash when the photo is taken. */
export const Flash = ({ on }: { on: string }) => <i key={on} className={css.flash} aria-hidden="true" />;

/** Seats I can throw the bomb at, in their own colours. */
export function rivals(view: RoomView) {
  return view.seats.filter((s) => s.id !== view.you && !s.waiting).map((s) => ({ ...s, skin: SKINS[s.look.color] }));
}
