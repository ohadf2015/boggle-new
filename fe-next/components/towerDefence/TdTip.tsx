'use client';

import { Lightbulb } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import type { Tip } from './tdTips';
import styles from './td.module.css';

/** One short line of coaching; the stage points at the real target while it shows. */
export function TdTip({ tip, holding, onDismiss, onSkip }: { tip: Tip; holding: boolean; onDismiss: () => void; onSkip: () => void }) {
  const { t } = useLanguage();
  return (
    <div className={cn('pointer-events-none absolute inset-x-2 z-10 flex justify-center', 'enemy' in tip.target ? 'bottom-3' : 'top-14 lg:top-3')} data-testid="td-tip" data-tip={tip.id}>
      <div key={tip.id} role="status" className={cn('pointer-events-auto flex max-w-sm items-center gap-2 rounded-neo border-[3px] border-neo-black bg-neo-yellow px-2.5 py-1.5 text-neo-black shadow-hard', styles.popIn)}>
        <Lightbulb className="size-5 shrink-0" aria-hidden />
        <p className="min-w-0 flex-1 text-sm font-black leading-snug">{t(`wordSiegeTd.tips.${tip.id}`)}</p>
        <div className="flex shrink-0 flex-col items-stretch gap-1">
          <button type="button" onClick={onDismiss} className="rounded-md border-2 border-neo-black bg-neo-lime px-2 font-neo-display text-xs font-black uppercase shadow-hard-sm active:translate-y-0.5">
            {t(holding ? 'wordSiegeTd.tips.go' : 'wordSiegeTd.tips.gotIt')}
          </button>
          <button type="button" onClick={onSkip} className="text-[10px] font-bold underline">
            {t('wordSiegeTd.tips.skip')}
          </button>
        </div>
      </div>
    </div>
  );
}
