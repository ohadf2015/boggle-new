'use client';
import type { RoomView } from '@/shared/v2/types';
import { fill, useStrings } from '../strings';
import css from '../v2.module.css';
import { Icon } from './icons';
import type { Show } from './useReveal';

interface Props { view: RoomView; show: Show }

/** What floats above each character. The stage moves these; we only fill them in. */
export function Tags({ view, show }: Props) {
  const t = useStrings();
  const { name } = view.phase;
  const lounge = name === 'lobby' || name === 'finale';
  return (
    <>
      {view.seats.map((s) => {
        const me = s.id === view.you;
        const row = name === 'reveal' ? view.rarest?.reveal?.rows.find((r) => r.seat === s.id) : undefined;
        const called = show.called.has(s.id);
        return (
          <div key={s.id} data-seat={s.id} className={css.tag} data-me={me || undefined} data-off={!s.connected || undefined}>
            {name === 'answer' && !s.waiting && (
              s.locked
                ? <span className={css.lock}><Icon name="check" /></span>
                : s.typing > 0 && <span className={css.typing}>{Array.from({ length: Math.min(8, s.typing) }, (_, i) => <i key={i} />)}</span>
            )}
            {name === 'hunt' && !s.waiting && (s.locked
              ? <span className={css.lock}><Icon name="check" /></span>
              : s.typing > 0 && <span className={css.typing} data-gold="">{Array.from({ length: Math.min(8, s.typing) }, (_, i) => <i key={i} />)}</span>)}
            {row && (me || called) && row.word && <span className={css.said} data-hit={called || undefined} dir="auto">{row.word}</span>}
            {row && called && <span className={css.gain} dir="ltr">+{row.points}</span>}
            {/* On the globe my colour says it all, and my name would hide letters. */}
            <span className={css.name} hidden={me && name === 'grab'}>
              {lounge && s.ready && <i className={css.dot}><Icon name="check" /></i>}
              <b dir="auto">{s.name}</b>
              {s.bot && <em>{t.bot}</em>}
              {me && <em data-you="">{t.you}</em>}
              {name === 'standings' && <u>{fill('{n}', { n: s.score })}</u>}
            </span>
          </div>
        );
      })}
    </>
  );
}
