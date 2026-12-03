'use client';

import type { RefObject } from 'react';
import { FastForward, Flag, Heart, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { tdArt } from './stage/tdTextures';
import styles from './td.module.css';

export interface HudSnapshot {
  gold: number;
  lives: number;
  wave: number;
  waves: number;
  hurt: number;
  coinBump: number;
}

interface Props {
  hud: HudSnapshot;
  goldRef: RefObject<HTMLSpanElement | null>;
  paused: boolean;
  speed: 1 | 2;
  muted: boolean;
  onPause: () => void;
  onSpeed: () => void;
  onMute: () => void;
}

const chip = 'flex h-8 shrink-0 items-center gap-1 rounded-neo border-[3px] border-neo-black bg-neo-cream px-1 font-neo-display text-sm font-black text-neo-black shadow-hard-sm sm:h-10 sm:gap-1.5 sm:px-2.5 sm:text-lg lg:h-9 lg:gap-1 lg:px-1.5 lg:text-base';
const iconBtn = 'grid size-8 shrink-0 place-items-center sm:size-10 lg:size-9 rounded-neo border-[3px] border-neo-black shadow-hard-sm active:translate-y-0.5 active:shadow-none';

export function TdHud({ hud, goldRef, paused, speed, muted, onPause, onSpeed, onMute }: Props) {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-1 sm:gap-2 lg:gap-1" data-testid="td-hud">
      <span key={`l${hud.hurt}`} className={cn(chip, hud.hurt > 0 && styles.shake)} aria-label={t('wordSiegeTd.lives')}>
        <Heart className="size-4 fill-neo-red text-neo-black sm:size-5" aria-hidden />
        <span data-testid="td-lives">{hud.lives}</span>
      </span>
      <span className={chip} aria-label={t('wordSiegeTd.gold')}>
        <span ref={goldRef} key={`g${hud.coinBump}`} className={cn('inline-block', hud.coinBump > 0 && styles.bump)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tdArt('coin')} alt="" className="size-4 sm:size-6" />
        </span>
        <span data-testid="td-gold" className="tabular-nums">{hud.gold}</span>
      </span>
      <span className={cn(chip, 'whitespace-nowrap bg-neo-lime')} aria-label={t('wordSiegeTd.wave', { n: Math.max(1, hud.wave), total: hud.waves })}>
        <Flag className="size-3.5 fill-neo-pink sm:size-4" aria-hidden />
        <span aria-hidden className="tabular-nums">{Math.max(1, hud.wave)}/{hud.waves}</span>
      </span>
      <span className="ms-auto flex gap-0.5 sm:gap-1">
        <button type="button" onClick={onSpeed} aria-pressed={speed === 2} aria-label={t('wordSiegeTd.speed', { n: speed === 2 ? 1 : 2 })} className={cn(iconBtn, speed === 2 ? 'bg-neo-yellow' : 'bg-neo-cream', 'flex w-auto gap-0.5 whitespace-nowrap px-1 text-sm font-neo-display font-black text-neo-black sm:px-1.5 sm:text-base')}>
          <FastForward className="size-4" aria-hidden />x{speed}
        </button>
        <button type="button" onClick={onPause} aria-label={t(paused ? 'wordSiegeTd.resume' : 'wordSiegeTd.pause')} className={cn(iconBtn, paused ? 'bg-neo-yellow' : 'bg-neo-cream', 'text-neo-black')}>
          {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
        </button>
        <button type="button" onClick={onMute} aria-label={t(muted ? 'wordSiegeTd.unmute' : 'wordSiegeTd.mute')} className={cn(iconBtn, 'bg-neo-cream text-neo-black')}>
          {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
        </button>
      </span>
    </div>
  );
}
