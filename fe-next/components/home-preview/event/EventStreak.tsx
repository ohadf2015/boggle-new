'use client';

import { StreakFlame } from '@/components/streak/StreakFlame';
import { streakTier, type StreakTier } from '@/lib/daily/streakRewards';
import styles from './eventMotion.module.css';

/** The flame grows a step at every tier, and the bigger ones pick up a halo, sparks and a crown of rays. */
const LOOK: Record<StreakTier, { size: number; halo: boolean; sparks: number; rays: boolean }> = {
  none: { size: 20, halo: false, sparks: 0, rays: false },
  ember: { size: 26, halo: false, sparks: 0, rays: false },
  flame: { size: 32, halo: false, sparks: 0, rays: false },
  blue: { size: 38, halo: true, sparks: 0, rays: false },
  violet: { size: 44, halo: true, sparks: 2, rays: false },
  legendary: { size: 50, halo: true, sparks: 3, rays: true },
};

interface EventStreakProps {
  days: number;
  atRisk: boolean;
  animate: boolean;
  label: string;
}

/** The streak as one visual on the date tag: a flame that grows with the run and frets when today is still open. */
export function EventStreak({ days, atRisk, animate, label }: EventStreakProps) {
  const tier = streakTier(days);
  const look = LOOK[tier];
  return (
    <span
      data-testid="hp-event-streak"
      data-tier={tier}
      data-size={look.size}
      data-risk={atRisk ? 'true' : undefined}
      role="img"
      aria-label={label}
      className={`relative -my-3 flex shrink-0 items-end gap-0.5 ${animate && atRisk ? styles.fret : ''}`}
    >
      <span className="relative flex items-end justify-center" style={{ width: look.size * 0.8, height: look.size }}>
        {look.rays ? <span aria-hidden="true" className={`absolute left-1/2 top-1/2 h-[150%] w-[190%] ${styles.rays} ${animate ? styles.spin : ''}`} /> : null}
        {look.halo ? <span aria-hidden="true" className={`absolute inset-x-[-22%] bottom-[-8%] top-[8%] rounded-full border-2 border-neo-cream/70 ${animate ? styles.halo : ''}`} /> : null}
        <StreakFlame days={days} size={look.size} mood={atRisk ? 'worried' : 'happy'} animated={animate} className="relative" />
        {Array.from({ length: look.sparks }, (_, i) => (
          <span key={i} aria-hidden="true" className={`absolute h-1.5 w-1.5 rounded-full bg-neo-yellow ${animate ? styles.spark : ''}`} style={{ left: `${[-18, 96, 40][i]}%`, top: `${[30, 12, -14][i]}%`, animationDelay: `${i * 0.5}s` }} />
        ))}
      </span>
      {days > 0 ? (
        <span aria-hidden="true" className={`font-neo-display font-bold tabular-nums leading-none ${atRisk ? 'text-neo-yellow' : 'text-neo-cream'}`} style={{ fontSize: Math.round(look.size * 0.56) }}>
          {days}
        </span>
      ) : null}
    </span>
  );
}
