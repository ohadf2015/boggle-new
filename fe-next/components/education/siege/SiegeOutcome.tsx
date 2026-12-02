'use client';

import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SiegeStatus } from '@/shared/siege/engine';
import { SIEGE_ART } from './siegeArt';
import styles from './siege.module.css';

/** The verdict stamp. Sun rays only when the class wins. */
export function SiegeOutcome({ status, killed }: { status: SiegeStatus; killed: number }) {
  const { t } = useLanguage();
  if (status === 'fighting') return null;
  const lost = status === 'overrun';
  return (
    <div data-testid="siege-outcome" className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-neo-navy/80 edu-sky:bg-edu-surface/80">
      {!lost && <div aria-hidden="true" className={cn('absolute size-[200cqmax] opacity-30 [background:repeating-conic-gradient(var(--neo-yellow)_0_10deg,transparent_10deg_20deg)]', styles.rays)} />}
      <div className="relative flex max-w-[90%] flex-col items-center gap-3 rounded-neo-lg border-4 border-neo-black bg-neo-cream px-8 py-5 text-center text-neo-black shadow-hard-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={lost ? SIEGE_ART.rubble : SIEGE_ART.castle} alt="" className="w-40 max-w-full" />
        <p className="font-neo-display text-3xl font-black uppercase leading-tight md:text-5xl">{t(lost ? 'wordSiege.overrunTitle' : status === 'won' ? 'wordSiege.wonTitle' : 'wordSiege.heldTitle')}</p>
        <p className="text-lg font-bold md:text-2xl">{t('wordSiege.stopped', { n: killed })}</p>
      </div>
    </div>
  );
}
