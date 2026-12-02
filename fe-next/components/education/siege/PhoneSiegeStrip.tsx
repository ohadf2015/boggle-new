'use client';

import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { Shield, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { triggerHaptic } from '@/utils/hapticFeedback';
import { useClassroomSiegeStore } from '@/stores/classroomSiegeStore';
import { CLASSROOM_SIEGE_EVENTS } from '@/shared/types/classroomSiege';
import { LANE_KEYS, SIEGE_ART } from './siegeArt';
import styles from './siege.module.css';

interface Props {
  socket: Pick<Socket, 'emit'> | null | undefined;
  me: string;
}

/** The student's half of the siege: which lane to defend, which one is in danger, and what their last word did. */
export function PhoneSiegeStrip({ socket, me }: Props) {
  const { t, dir } = useLanguage();
  const view = useClassroomSiegeStore((s) => s.view);
  const [lane, setLane] = useState<number | null>(null);
  const mine = view?.shots.find((s) => s.username === me);
  const mineId = mine?.id;
  const castle = view?.castle;

  useEffect(() => {
    if (mineId) triggerHaptic('success');
  }, [mineId]);
  useEffect(() => {
    if (view && castle !== undefined && castle < view.castleMax) triggerHaptic('warning');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- buzz only when the castle takes a hit
  }, [castle]);

  if (!view) return null;
  const aim = (next: number) => {
    setLane(next);
    triggerHaptic('selection');
    socket?.emit(CLASSROOM_SIEGE_EVENTS.aim, { lane: next });
  };

  return (
    <div data-testid="phone-siege-strip" className="relative z-20 mx-auto w-full max-w-md px-2 pb-1">
      <div className="mb-1 flex items-center justify-between gap-2 font-neo-display text-xs font-black uppercase text-neo-cream edu-sky:text-edu-ink">
        <span>{view.status === 'fighting' ? t('wordSiege.pickLane') : t(view.status === 'overrun' ? 'wordSiege.overrunTitle' : 'wordSiege.heldTitle')}</span>
        <span className="flex items-center gap-1" dir="ltr"><Shield className="size-3.5" aria-hidden="true" />{view.castle}/{view.castleMax}</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {LANE_KEYS.map((key, i) => {
          const front = view.enemies.filter((e) => e.lane === i).sort((a, b) => b.pos - a.pos)[0];
          return (
            <button
              key={key}
              type="button"
              aria-pressed={lane === i}
              onClick={() => aim(i)}
              className={cn(
                'relative flex min-h-12 flex-col items-center justify-center overflow-hidden rounded-neo border-[3px] border-neo-black px-1 font-neo-display text-xs font-black uppercase text-neo-black active:translate-y-0.5',
                lane === i ? 'bg-neo-lime shadow-hard' : 'bg-neo-cream',
              )}
            >
              <span aria-hidden="true" className="absolute inset-y-0 start-0 w-full origin-left bg-neo-pink/60 transition-transform duration-1000 ease-linear rtl:origin-right" style={{ transform: `scaleX(${front?.pos ?? 0})` }} />
              <span className="relative flex items-center gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {front && <img src={SIEGE_ART[front.kind]} alt="" className="size-6" />}
                {t(key)}
              </span>
            </button>
          );
        })}
      </div>
      {mine && (
        <span key={mine.id} data-testid="phone-siege-pop" dir={dir} className={cn('pointer-events-none absolute end-3 -top-1 z-30 flex items-center gap-1 rounded-full border-2 border-neo-black bg-neo-yellow px-3 py-0.5 font-neo-display text-sm font-black text-neo-black shadow-hard', styles.pop)}>
          {mine.lesson && <Snowflake className="size-3.5" aria-hidden="true" />}
          {mine.upgraded ? t('wordSiege.upgraded') : mine.lesson ? t('wordSiege.lessonStrike') : t('wordSiege.hit', { n: mine.dmg })}
        </span>
      )}
    </div>
  );
}
