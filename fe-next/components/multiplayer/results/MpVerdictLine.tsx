'use client';

import { memo } from 'react';
import { Trophy } from 'lucide-react';
import { AdaptiveMotion } from '@/components/motion/AdaptiveMotion';
import { MOTION, STAGGER_STEP } from '@/components/motion/tokens';
import { cn } from '@/lib/utils';
import type { VerdictLine } from './mpResultsLive';
import fx from './mpResults.module.css';

type TFn = (key: string, params?: Record<string, string | number>) => string;

const TONE = {
  win: 'text-neo-yellow',
  other: 'text-neo-white',
  neutral: 'text-neo-cream',
} as const;

export interface MpVerdictLineProps {
  verdict: VerdictLine;
  /** Series final: the champion(s) on the series ladder. */
  champions?: readonly string[];
  /** The line lands with the first podium beat. */
  revealed: boolean;
  t: TFn;
  className?: string;
}

/**
 * The results open with one line: who won, then my place when it wasn't me.
 * Each word drops in on a spring, staggered; reduced motion shows it still.
 * Its height is laid out before the reveal, so the podium never jumps.
 */
function MpVerdictLineImpl({ verdict, champions = [], revealed, t, className }: MpVerdictLineProps) {
  const text = t(verdict.key, verdict.params);
  const words = text.split(/(\s+)/).filter((w) => w.length > 0);
  return (
    <div data-testid="mp-verdict-line" data-tone={verdict.tone} className={cn('w-full flex flex-col items-center text-center min-h-[calc(40px*var(--mp-u,1))]', !revealed && 'invisible', className)}>
      <h2
        dir="auto"
        aria-live="polite"
        className={cn('font-neo-display font-bold uppercase leading-[1.05] text-[calc(26px*var(--mp-u,1))] [text-shadow:2px_2px_0_#000] [overflow-wrap:anywhere]', TONE[verdict.tone])}
      >
        {revealed
          ? words.map((w, i) => (/^\s+$/.test(w) ? w : (
            <AdaptiveMotion.span
              key={`${verdict.key}-${i}`}
              className="inline-block"
              initial={{ y: -22, rotate: i % 2 ? 6 : -6, scale: 1.3 }}
              animate={{ y: 0, rotate: 0, scale: 1 }}
              transition={{ ...MOTION.pop, delay: i * STAGGER_STEP }}
            >
              {w}
            </AdaptiveMotion.span>
          )))
          : text}
      </h2>
      {(verdict.place || champions.length > 0) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {verdict.place && (
            <span className={cn('text-[calc(13px*var(--mp-u,1))] font-bold text-neo-white/80', revealed && fx.chipPop)}>
              {t(verdict.place.key, verdict.place.params)}
            </span>
          )}
          {champions.length > 0 && (
            <span
              data-testid="mp-series-champion"
              className={cn('inline-flex items-center gap-1 rounded-full border-2 border-neo-black bg-neo-yellow px-2.5 py-0.5 text-neo-black font-bold text-[calc(11px*var(--mp-u,1))]', revealed && fx.chipPop)}
            >
              <Trophy aria-hidden="true" className="w-3.5 h-3.5" />
              <span dir="auto" className="truncate max-w-[10rem]">{champions[0]}</span>
              {champions.length > 1 && <span className="tabular-nums">+{champions.length - 1}</span>}
              <span className="uppercase">· {t('mpUi.results.seriesChampion')}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export const MpVerdictLine = memo(MpVerdictLineImpl);
MpVerdictLine.displayName = 'MpVerdictLine';
