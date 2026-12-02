'use client';

import { useState } from 'react';
import { Shield, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SiegeShot, SiegeView } from '@/shared/siege/engine';
import { LANE_KEYS, SIEGE_ART } from './siegeArt';
import styles from './siege.module.css';

const SIZE = { grunt: '7.5cqw', brute: '9cqw', king: '11cqw' } as const;

/**
 * Castle left, gate right, three lanes. Everything is sized in cqw of this box, so the projector,
 * a laptop window and the solo phone screen all draw the same battle. Always LTR: it is a map.
 */
export function SiegeBattlefield({ view, showAim = true }: { view: SiegeView; showAim?: boolean }) {
  const { t, dir } = useLanguage();
  const castleDown = view.castle === 0;
  // Only shots that arrive while we are watching animate; a reconnect never replays old ones.
  const [seenAtMount] = useState(() => view.shots[0]?.id ?? 0);
  const fresh = view.shots.filter((s) => s.id > seenAtMount);

  return (
    <div dir="ltr" data-testid="siege-battlefield" className="relative flex w-full gap-[1cqw] [container-type:inline-size]">
      <div className="flex w-[16cqw] shrink-0 flex-col items-center justify-center gap-[1cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={view.castle} src={castleDown ? SIEGE_ART.rubble : SIEGE_ART.castle} alt="" className={cn('w-full', view.castle < view.castleMax && styles.hurt)} />
        <div className="flex items-center gap-[0.6cqw] rounded-full border-[0.3cqw] border-neo-black bg-neo-cream px-[1cqw] py-[0.3cqw] font-neo-display font-black text-neo-black shadow-hard">
          <Shield className="size-[2.4cqw]" strokeWidth={3} aria-hidden="true" />
          <span className="text-[2.4cqw] leading-none tabular-nums" data-testid="siege-castle-hp">{view.castle}/{view.castleMax}</span>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[1cqw]">
        {view.towers.map((level, lane) => (
          <SiegeLane
            key={lane}
            lane={lane}
            level={level}
            view={view}
            shot={fresh.find((s) => s.lesson || s.lane === lane)}
            label={t(LANE_KEYS[lane]!)}
            defenders={showAim ? view.aim[lane]! : 0}
            textDir={dir}
          />
        ))}
      </div>
    </div>
  );
}

interface LaneProps {
  lane: number;
  level: number;
  view: SiegeView;
  shot: SiegeShot | undefined;
  label: string;
  defenders: number;
  textDir: string;
}

function SiegeLane({ lane, level, view, shot, label, defenders, textDir }: LaneProps) {
  const enemies = view.enemies.filter((e) => e.lane === lane);
  const lead = enemies.reduce((max, e) => Math.max(max, e.pos), 0);
  const reach = `${Math.max(6, (1 - lead) * 66)}cqw`;
  return (
    <div
      data-testid={`siege-lane-${lane}`}
      className={cn('relative h-[12cqw] overflow-hidden rounded-[1.4cqw] border-[0.35cqw] border-neo-black', lead > 0.7 ? 'bg-neo-pink/70' : lane % 2 ? 'bg-neo-lime/50' : 'bg-neo-lime/70', view.frozen && 'bg-neo-cyan/70')}
    >
      <div className="absolute inset-y-[44%] start-0 end-0 border-t-[0.5cqw] border-dashed border-neo-black/20" aria-hidden="true" />
      <span dir={textDir} className="absolute end-[1cqw] top-[0.4cqw] font-neo-display text-[1.6cqw] font-black uppercase text-neo-black/70">{label}</span>
      {defenders > 0 && (
        <span className="absolute start-[45%] top-[0.5cqw] z-20 flex items-center gap-[0.4cqw] rounded-full border-[0.25cqw] border-neo-black bg-neo-cream px-[0.8cqw] font-neo-display text-[1.8cqw] font-black text-neo-black tabular-nums">
          <Shield className="size-[1.8cqw]" strokeWidth={3} aria-hidden="true" />{defenders}
        </span>
      )}
      <div className="absolute bottom-[0.4cqw] start-[0.4cqw] z-10 w-[9cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={shot?.id ?? 'idle'} src={SIEGE_ART.tower} alt="" className={cn('w-full', shot && styles.hurt)} />
        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-[0.3cqw]" aria-hidden="true">
          {Array.from({ length: level }, (_, i) => <span key={i} className="size-[1.3cqw] rounded-full border-[0.2cqw] border-neo-black bg-neo-yellow" />)}
        </div>
      </div>
      {enemies.map((e) => (
        <div
          key={e.id}
          data-testid="siege-enemy"
          className={cn('absolute bottom-[0.6cqw] start-0', styles.march)}
          style={{ width: SIZE[e.kind], transform: `translateX(${8 + (1 - e.pos) * 63}cqw)` }}
        >
          <div className="mx-auto mb-[0.2cqw] h-[0.8cqw] w-[80%] overflow-hidden rounded-full border-[0.2cqw] border-neo-black bg-neo-cream">
            <div className="h-full origin-left bg-neo-red transition-transform duration-300" style={{ transform: `scaleX(${e.hp / e.maxHp})` }} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SIEGE_ART[e.kind]} alt="" className={cn('w-full origin-bottom', styles.waddle, view.frozen && styles.frozen)} />
        </div>
      ))}
      {shot && (
        <>
          <span
            key={`shell-${shot.id}`}
            aria-hidden="true"
            className={cn('absolute bottom-[5cqw] start-[8cqw] z-20 size-[3cqw] rounded-[0.6cqw] border-[0.3cqw] border-neo-black bg-neo-yellow', styles.shell)}
            style={{ '--reach': reach } as React.CSSProperties}
          />
          {shot.lane === lane && (
            <span key={`pop-${shot.id}`} dir={textDir} className={cn('absolute start-[11cqw] top-[3.4cqw] z-30 flex items-center gap-[0.6cqw] rounded-full border-[0.3cqw] border-neo-black bg-neo-cream px-[1.2cqw] py-[0.3cqw] font-neo-display text-[2.2cqw] font-black text-neo-black shadow-hard', styles.pop)}>
              {shot.lesson && <Snowflake className="size-[2.2cqw]" strokeWidth={3} aria-hidden="true" />}
              <bdi>{shot.username}</bdi>
              <span className="tabular-nums" dir="ltr">−{shot.dmg}</span>
            </span>
          )}
        </>
      )}
    </div>
  );
}
