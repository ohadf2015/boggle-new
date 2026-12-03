'use client';

import { Gift, Sparkles, Swords } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import type { Boon, EnemyKind, WavePlan } from '@/shared/td/types';
import { ENEMY_ART } from './stage/tdTextures';
import type { LessonWord } from './tdQuestion';
import styles from './td.module.css';

interface Props {
  preview: WavePlan | null;
  ward: number | null;
  words: readonly LessonWord[];
  offer: Boon[] | null;
  nextWaveIn: number;
  earlyBonus: number;
  meter: number;
  locked: boolean;
  strikeReady: boolean;
  onCallWave: () => void;
  onStrike: () => void;
  onTakeBoon: (index: number) => void;
  /** a mini tutorial is pointing here */
  highlight?: 'ward' | 'strike' | null;
}

const box = 'rounded-neo border-[3px] border-neo-black bg-neo-cream p-2 text-neo-black shadow-hard';

export function TdWavePanel(p: Props) {
  const { t } = useLanguage();
  const { preview } = p;
  const counting = Number.isFinite(p.nextWaveIn) && preview;
  const groups = Object.entries((preview?.groups ?? []).reduce<Record<string, number>>((acc, g) => ({ ...acc, [g.kind]: (acc[g.kind] ?? 0) + g.count }), {}));
  const ward = p.ward === null ? null : p.words[p.ward];
  return (
    <div className="flex flex-col gap-2" data-testid="td-wave-panel">
      {p.offer && (
        <div className={cn(box, 'bg-neo-yellow', styles.popIn)} data-testid="td-offer">
          <p className="mb-1 flex items-center gap-1 font-neo-display text-xs font-black uppercase">
            <Gift className="size-4" aria-hidden />
            {t('wordSiegeTd.offerTitle')}
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {p.offer.map((boon, i) => (
              <button key={boon} type="button" onClick={() => p.onTakeBoon(i)} data-testid={`td-boon-${boon}`} className="rounded-neo border-[3px] border-neo-black bg-neo-cream p-1.5 text-start shadow-hard-sm active:translate-y-0.5">
                <span className="block font-neo-display text-sm font-black leading-tight">{t(`wordSiegeTd.boons.${boon}.name`)}</span>
                <span className="block text-[11px] font-bold leading-tight">{t(`wordSiegeTd.boons.${boon}.blurb`)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={cn(box, 'flex items-stretch gap-2')}>
        <div className="min-w-0 flex-1">
          <p className="font-neo-display text-xs font-black uppercase">
            {preview ? t('wordSiegeTd.nextWave') : t('wordSiegeTd.lastWave')}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {groups.map(([kind, count]) => (
              <span key={kind} className="flex items-center gap-0.5 rounded-md border-2 border-neo-black bg-neo-white/70 pe-1" title={t(`wordSiegeTd.enemies.${kind}`)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ENEMY_ART(kind as EnemyKind, 'a')} alt={t(`wordSiegeTd.enemies.${kind}`)} className="size-7 object-contain" />
                <span className="text-sm font-black tabular-nums">{count}</span>
              </span>
            ))}
            {preview?.event && <span className="self-center rounded-sm bg-neo-black px-1 text-xs font-black text-neo-yellow" data-testid="td-event">{t(`wordSiegeTd.events.${preview.event}`)}</span>}
          </div>
          {ward && (
            <p className={cn('mt-1 rounded-md border-2 border-neo-black bg-neo-purple/25 px-1.5 py-0.5 text-xs font-bold leading-snug', p.highlight === 'ward' && styles.tipTarget)} dir="auto" data-testid="td-ward">
              <span className="font-neo-display font-black uppercase">{t('wordSiegeTd.ward')}</span> {ward.meaning}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={p.onCallWave}
          disabled={!counting}
          data-testid="td-call-wave"
          className={cn('flex min-w-20 flex-col items-center justify-center rounded-neo border-[3px] border-neo-black bg-neo-pink px-1.5 font-neo-display font-black text-neo-white shadow-hard-sm active:translate-y-0.5 active:shadow-none disabled:opacity-40', counting && styles.popIn)}
        >
          <Swords className="size-5" aria-hidden />
          <span className="text-sm leading-tight">{t('wordSiegeTd.callWave')}</span>
          {counting && (
            <span className="text-xs leading-tight tabular-nums">
              {t('wordSiegeTd.waveIn', { s: Math.ceil(p.nextWaveIn) })} +{p.earlyBonus}
            </span>
          )}
        </button>
      </div>
      <div className="flex items-center gap-2" data-testid="td-meter">
        {p.strikeReady ? (
          <button type="button" onClick={p.onStrike} data-testid="td-strike" className={cn('flex min-h-10 flex-1 items-center justify-center gap-1 rounded-neo border-[3px] border-neo-black bg-neo-purple font-neo-display text-base font-black uppercase text-neo-white shadow-hard-sm active:translate-y-0.5', p.highlight === 'strike' ? styles.tipTarget : styles.meterFull)}>
            <Sparkles className="size-5" aria-hidden />
            {t('wordSiegeTd.strike')}
          </button>
        ) : (
          <>
            <span className="font-neo-display text-xs font-black uppercase text-neo-cream">{t(p.locked ? 'wordSiegeTd.meterLocked' : 'wordSiegeTd.meter')}</span>
            <div className="relative h-4 flex-1 overflow-hidden rounded-full border-[3px] border-neo-black bg-neo-navy">
              <div className={cn('h-full transition-[width] duration-300', p.locked ? 'bg-neo-gray' : 'bg-neo-purple')} style={{ width: `${Math.round(p.meter * 100)}%` }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
