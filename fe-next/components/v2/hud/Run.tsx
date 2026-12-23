'use client';
import { useEffect } from 'react';
import type { Charm, RunView } from '@/shared/v2/blast/types';
import type { RoomView } from '@/shared/v2/types';
import { fill, useStrings } from '../strings';
import { sfx } from '../sound';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { Icon, type IconName } from './icons';

export const CHARM_ICON: Record<Charm, IconName> = {
  vowels: 'vowels', long: 'long', short: 'short', bomber: 'bomb', moves: 'moves', miner: 'pick', echo: 'echo', jeweler: 'gem', heart: 'heart',
};

/** Points against the target, moves left and hearts: everything a run hangs on, in one bar. */
export function RunBar({ run }: { run: RunView }) {
  const t = useStrings();
  const full = Math.min(1, run.got / run.target);
  return (
    <div className={css.runBar} data-kind={run.kind}>
      <div className={css.runGoal} role="progressbar" aria-valuemin={0} aria-valuemax={run.target} aria-valuenow={Math.min(run.got, run.target)} aria-label={fill(t.run.wave, { n: run.wave, total: run.waves })}>
        <i style={{ transform: `scaleX(${full})` }} /><b dir="ltr">{run.got} / {run.target}</b>
      </div>
      <span className={css.runMoves} data-low={run.moves < 3 || undefined}><b key={run.moves}>{run.moves}</b>{t.run.moves}</span>
      <span className={css.hearts} role="img" aria-label={fill(t.run.hearts, { n: run.hearts })}>{Array.from({ length: run.hearts }, (_, i) => <Icon key={i} name="heart" />)}</span>
    </div>
  );
}

/** The wave I am in, and the charms I carry. */
export function RunLine({ run }: { run: RunView }) {
  const t = useStrings();
  return (
    <div className={css.runLine}>
      <b>{fill(t.run.wave, { n: run.wave, total: run.waves })}</b>
      <span>{run.tricks.length ? run.tricks.map((k) => t.run.tricks[k]).join(' ') : t.run.kinds[run.kind]}</span>
      {run.charms.length > 0 && <ul aria-label={t.run.mine}>{run.charms.map((c) => <li key={c} title={t.run.charms[c][1]} aria-label={t.run.charms[c].join(': ')}><Icon name={CHARM_ICON[c]} /></li>)}</ul>}
    </div>
  );
}

/** Three cards after a wave. The game waits for as long as it takes. */
export function CharmPick({ view, room }: { view: RoomView; room: RoomApi }) {
  const t = useStrings();
  const offer = view.blast?.run?.offer;
  useEffect(() => {
    if (!offer) return;
    const key = (e: KeyboardEvent) => {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < offer.length) take(i);
    };
    const take = (i: number) => { sfx.win(); void room.act({ t: 'charm', i }); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [offer, room]);
  if (!offer) return null;
  return (
    <div className={css.pickCharm} role="group" aria-label={t.run.pick}>
      <h2>{t.run.pick}</h2>
      {offer.map((c, i) => (
        <button key={c} type="button" className={css.charm} data-charm={c} style={{ animationDelay: `${350 + i * 110}ms` }} onClick={() => { sfx.win(); void room.act({ t: 'charm', i }); }}>
          <i><Icon name={CHARM_ICON[c]} /></i><span><b>{t.run.charms[c][0]}</b>{t.run.charms[c][1]}</span><kbd aria-hidden="true">{i + 1}</kbd>
        </button>
      ))}
    </div>
  );
}
