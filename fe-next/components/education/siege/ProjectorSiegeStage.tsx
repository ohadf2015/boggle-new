'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { useClassroomSiegeStore } from '@/stores/classroomSiegeStore';
import { SiegeBattlefield } from './SiegeBattlefield';
import { SiegeOutcome } from './SiegeOutcome';
import styles from './siege.module.css';

interface Props {
  remainingTime: number;
  joinCode?: string | null;
  trailing?: ReactNode;
  style?: CSSProperties;
}

function useSiegeSounds() {
  const view = useClassroomSiegeStore((s) => s.view);
  const { playBossHitSound, playBossPhaseChangeSound, playBlastLightningSound, playVictorySound, playDefeatSound } = useSoundEffects();
  const shotId = view?.shots[0]?.id ?? 0;
  const lesson = view?.shots[0]?.lesson;
  const castle = view?.castle ?? 0;
  const status = view?.status;
  const lastCastle = useRef(castle);
  const lastSfx = useRef(0);
  useEffect(() => {
    if (!shotId || Date.now() - lastSfx.current < 220) return;
    lastSfx.current = Date.now();
    if (lesson) playBlastLightningSound();
    else playBossHitSound();
  }, [shotId, lesson, playBossHitSound, playBlastLightningSound]);
  useEffect(() => {
    if (castle < lastCastle.current) playBossPhaseChangeSound();
    lastCastle.current = castle;
  }, [castle, playBossPhaseChangeSound]);
  useEffect(() => {
    if (status === 'won' || status === 'held') playVictorySound();
    if (status === 'overrun') playDefeatSound();
  }, [status, playVictorySound, playDefeatSound]);
}

export function ProjectorSiegeStage({ remainingTime, joinCode, trailing, style }: Props) {
  const { t } = useLanguage();
  const view = useClassroomSiegeStore((s) => s.view);
  useSiegeSounds();
  if (!view) return null;
  const clock = `${Math.floor(remainingTime / 60)}:${String(Math.max(0, remainingTime % 60)).padStart(2, '0')}`;

  return (
    <div data-testid="projector-siege-stage" className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-neo-navy edu-sky:bg-edu-page [container-type:size]" style={style}>
      {trailing && <div className="absolute end-3 top-3 z-50 flex gap-2">{trailing}</div>}
      <div className="m-auto flex w-[min(98cqw,calc(100cqh*1.65))] flex-col gap-[1.2cqw] [container-type:inline-size]">
        <header className="flex items-center gap-[1.5cqw] pe-[12cqw] font-neo-display font-black uppercase text-neo-cream edu-sky:text-edu-ink">
          <h1 className="text-[3.6cqw] leading-none">{t('wordSiege.title')}</h1>
          <span className="flex items-center gap-[0.5cqw] text-[2.8cqw] tabular-nums" dir="ltr"><Timer className="size-[2.6cqw]" aria-hidden="true" />{clock}</span>
          <span className="text-[2.2cqw]" data-testid="siege-progress">{t('wordSiege.progress', { n: view.killed, total: view.total })}</span>
          {joinCode && <span className="ms-auto rounded-full border-[0.3cqw] border-neo-black bg-neo-cream px-[1.2cqw] text-[2.2cqw] text-neo-black" dir="ltr">{joinCode}</span>}
        </header>
        <div key={view.castle} className={cn(view.castle < view.castleMax && styles.shake)}>
          <SiegeBattlefield view={view} />
        </div>
        <p className="text-balance text-center font-neo-body text-[1.6cqw] font-bold leading-snug text-neo-cream edu-sky:text-edu-ink">{t('wordSiege.howto')}</p>
      </div>
      <SiegeOutcome status={view.status} killed={view.killed} />
    </div>
  );
}
