'use client';
import { useState } from 'react';
import { LOOK_COLORS, LOOK_HATS, NAME_MAX, type Look, type SeatView } from '@/shared/v2/types';
import { fill, useStrings } from '../strings';
import { sfx } from '../sound';
import { SKINS } from '../stage/skins';
import css from '../v2.module.css';
import { foundHats, mayWear } from './gifts';
import { Icon } from './icons';

interface Props { me: SeatView; taken: ReadonlySet<number>; onWear: (name: string, look: Look) => void; onClose: () => void }

/** Changes show on your character at once, so there is nothing to save. */
export function Dress({ me, taken, onWear, onClose }: Props) {
  const t = useStrings();
  const [name, setName] = useState(me.name);
  const [found] = useState(foundHats);
  const wear = (look: Look) => { sfx.boop(); onWear(name, look); };
  return (
    <div className={css.panel} role="dialog" aria-label={t.dress}>
      <div className={css.rowOf}>
        <input className={css.field} dir="auto" value={name} maxLength={NAME_MAX} aria-label={t.yourName} onChange={(e) => setName(e.target.value)} onBlur={() => onWear(name, me.look)} />
        <button type="button" className={css.small} onClick={() => { onWear(name, me.look); onClose(); }}><Icon name="check" />{t.done}</button>
      </div>
      <div className={css.swatches}>
        {Array.from({ length: LOOK_COLORS }, (_, i) => (
          <button key={i} type="button" className={css.swatch} style={{ background: SKINS[i] }} aria-label={fill(t.color, { n: i + 1 })} aria-pressed={me.look.color === i} disabled={taken.has(i)} onClick={() => wear({ ...me.look, color: i })} />
        ))}
      </div>
      <div className={css.hats}>
        {Array.from({ length: LOOK_HATS }, (_, i) => (
          <button key={i} type="button" className={css.pick} aria-pressed={me.look.hat === i} disabled={!mayWear(i, found) && me.look.hat !== i} onClick={() => wear({ ...me.look, hat: i })}>{t.hats[i]}{!mayWear(i, found) && <small>{t.gift.locked}</small>}</button>
        ))}
      </div>
    </div>
  );
}
