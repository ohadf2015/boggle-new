'use client';

import React from 'react';
import { DISC, letterPoint } from '@/lib/wordWheel/discGeometry';
import { FLAME_INNER, FLAME_OUTER } from './FireGlyph';
import styles from './wheelFire.module.css';

export interface WheelFireAuraProps {
  /** Outer index of the fire letter. */
  index: number;
  outerCount: number;
  /** In the word being spelled (or under the finger): the flames flare. */
  lit: boolean;
  /** Changes each time an accepted word used the fire letter: a burst of sparks. */
  burstKey?: number | null;
  reducedMotion?: boolean;
}

const EMBERS = [0, 1, 2, 3, 4];
const SPARKS = [0, 1, 2, 3, 4, 5, 6, 7];

/**
 * What sits behind today's fire letter: a crown of inked flames that flicker, a heat ring
 * turning around the tile and embers drifting up. Drawn under the letters and the trail;
 * transforms and opacity only, so it costs nothing on a phone.
 */
export function WheelFireAura({ index, outerCount, lit, burstKey = null, reducedMotion = false }: WheelFireAuraProps) {
  const at = letterPoint(index, outerCount);
  const s = DISC.outer;
  const w = s * 1.55;
  // The top slot sits right under the word line: a lower crown keeps clear of it.
  const h = s * (at.y < 20 ? 1.45 : 1.7);
  const ring = s * 1.34;

  return (
    <>
      <div
        data-testid="wheel-fire-aura"
        data-lit={lit ? 'true' : 'false'}
        data-still={reducedMotion ? 'true' : undefined}
        aria-hidden
        className={styles.aura}
        style={{ width: `${w}%`, height: `${h}%`, left: `${at.x - w / 2}%`, top: `${at.y + s * 0.5 - h}%` }}
      >
        <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" className={styles.flames}>
          <g className={styles.outer}>
            <path d={FLAME_OUTER} fill="var(--neo-orange)" stroke="#0b0b1a" strokeWidth={4} strokeLinejoin="round" />
          </g>
          <g className={styles.inner}>
            <path d={FLAME_INNER} fill="var(--neo-yellow)" stroke="#0b0b1a" strokeWidth={3} strokeLinejoin="round" />
          </g>
        </svg>
        {!reducedMotion && EMBERS.map((i) => (
          <span key={i} className={styles.ember} style={{ '--e': i } as React.CSSProperties} />
        ))}
      </div>
      <div
        aria-hidden
        className={styles.ring}
        data-lit={lit ? 'true' : 'false'}
        data-still={reducedMotion ? 'true' : undefined}
        style={{ width: `${ring}%`, height: `${ring}%`, left: `${at.x - ring / 2}%`, top: `${at.y - ring / 2}%` }}
      >
        <svg viewBox="0 0 100 100" className={styles.ringSvg}>
          <circle cx={50} cy={50} r={46} fill="none" stroke="var(--neo-orange)" strokeWidth={3.2} strokeDasharray="10 7" strokeLinecap="round" />
        </svg>
      </div>
      {burstKey !== null && !reducedMotion && (
        <div
          key={burstKey}
          data-testid="wheel-fire-burst"
          aria-hidden
          className={styles.burst}
          style={{ width: `${s}%`, height: `${s}%`, left: `${at.x - s / 2}%`, top: `${at.y - s / 2}%` }}
        >
          {SPARKS.map((i) => (
            <span key={i} className={styles.spark} style={{ '--a': `${i * 45 + 22}deg` } as React.CSSProperties} />
          ))}
          <span className={styles.flash} />
        </div>
      )}
    </>
  );
}

export default WheelFireAura;
