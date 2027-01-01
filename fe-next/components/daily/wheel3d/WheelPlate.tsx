import { memo } from 'react';
import { LAMPS, freshLamp, lampAngle, lampLevel } from './lamps';
import styles from './wheel3d.module.css';

const R = 48.8;
const DEPTH = 10;
const LAMP_RING = 45.5;
/** First pass round the rim, second, third. */
const LAMP_COLOURS = ['#eaff8a', '#ff8fd0', '#7df6ff'];
const at = (deg: number, r: number) => {
  const rad = (deg * Math.PI) / 180;
  return { x: 50 + Math.sin(rad) * r, y: 50 - Math.cos(rad) * r };
};
/** Studs on the part of the side that faces the player. */
const STUDS = Array.from({ length: 21 }, (_, i) => 100 + i * 8).map((deg) => ({ ...at(deg, R * 0.985), w: Math.abs(Math.cos((deg * Math.PI) / 180)) }));

interface WheelPlateProps {
  words: number;
  dir: 'ltr' | 'rtl';
  /** The verdict playing right now: a good word lights its lamp, a refused one flushes the rim red. */
  verdict: 'good' | 'bad' | null;
}

/** The thick turntable the letters stand on, with a lamp on its rim for every word found. Flat vector, painted once. */
const WheelPlate = memo(function WheelPlate({ words, dir, verdict }: WheelPlateProps) {
  const fresh = verdict === 'good' ? freshLamp(words) : null;
  return (
    <svg data-testid="wheel-plate" data-bad={verdict === 'bad' ? '' : undefined} aria-hidden viewBox="0 0 100 100" className={styles.plate}>
      <defs>
        <radialGradient id="ww3-shade"><stop offset="0.7" stopColor="#000" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id="ww3-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" className={styles.sideTop} /><stop offset="1" className={styles.sideDeep} /></linearGradient>
        <linearGradient id="ww3-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className={styles.rimTop} /><stop offset="1" className={styles.rimDeep} /></linearGradient>
        <radialGradient id="ww3-well" cx="0.5" cy="0.3" r="0.8"><stop offset="0" className={styles.wellTop} /><stop offset="1" stopColor="#14103c" /></radialGradient>
        {LAMP_COLOURS.map((colour, i) => (
          <radialGradient key={colour} id={`ww3-glow-${i + 1}`}><stop offset="0.35" stopColor={colour} /><stop offset="1" stopColor={colour} stopOpacity="0" /></radialGradient>
        ))}
      </defs>
      <ellipse cx="51" cy="65" rx="57" ry="53" fill="url(#ww3-shade)" />
      <path d={`M ${50 - R} 50 V ${50 + DEPTH} A ${R} ${R} 0 0 0 ${50 + R} ${50 + DEPTH} V 50 Z`} fill="url(#ww3-side)" stroke="#0b0b1e" strokeWidth="2.2" />
      {STUDS.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y + DEPTH * 0.55} rx={0.2 + 0.75 * s.w} ry="1.25" fill="#fff" opacity="0.26" />)}
      <circle cx="50" cy="50" r={R} fill="url(#ww3-rim)" stroke="#0b0b1e" strokeWidth="1.1" />
      <circle cx="50" cy="50" r={R - 1} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" />
      <circle cx="50" cy="50" r="42.4" fill="#0b0b1e" />
      <circle cx="50" cy="50.9" r="41.5" fill="url(#ww3-well)" />
      <circle cx="50" cy="50.6" r="35.5" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="13" />
      <circle cx="50" cy="50" r="17.5" fill="none" stroke="#bfff00" strokeOpacity="0.22" strokeWidth="0.6" />
      {Array.from({ length: LAMPS }, (_, i) => {
        const { x, y } = at(lampAngle(i, dir), LAMP_RING);
        const level = lampLevel(i, words);
        const isFresh = i === fresh;
        return (
          <g key={i} data-lamp={level} data-fresh={isFresh ? '' : undefined} className={styles.lamp}>
            <circle cx={x} cy={y} r="3.6" fill={level ? `url(#ww3-glow-${level})` : 'none'} className={styles.halo} />
            <circle cx={x} cy={y + 0.4} r="1.7" fill="#0b0b1e" />
            <circle cx={x} cy={y} r="1.4" fill="#2b2170" />
            <circle cx={x} cy={y} r="1.5" fill={level ? LAMP_COLOURS[level - 1] : 'none'} className={styles.bulb} />
            <circle cx={x - 0.4} cy={y - 0.45} r="0.4" fill="#fff" opacity="0.6" />
          </g>
        );
      })}
    </svg>
  );
});

export default WheelPlate;
