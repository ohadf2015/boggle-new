'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { MpReadyAvatars } from './MpReadyAvatars';
import type { ReadyRosterEntry } from './mpResultsLive';
import fx from './mpResults.module.css';

type TFn = (key: string, params?: Record<string, string | number>) => string;

export interface MpResultsCtaBarProps {
  /** My card's beat has landed: the social row shows (it is laid out, hidden, before). */
  revealed: boolean;
  /** The reveal handed over: the CTA rises in place of the skip hint. */
  footerShown: boolean;
  /** Who readies for the next round; null hides the avatars (classroom, solo host). */
  ready: { players: ReadyRosterEntry[]; ready: number; total: number } | null;
  /** NEXT UP chip (host opens the picker; joiner sees the pick). */
  nextModeChip: ReactNode;
  onSkip: () => void;
  t: TFn;
  /** The one CTA (MpIntermissionFooter / MpFinalFooter), countdown on it. */
  children: ReactNode;
}

/**
 * The pinned footer: a quiet social row (who is in, live · next mode chip)
 * over the ONE primary CTA. Before the reveal ends, the CTA's place holds the
 * skip hint at the CTA's height, so nothing jumps when it rises.
 */
export function MpResultsCtaBar({ revealed, footerShown, ready, nextModeChip, onSkip, t, children }: MpResultsCtaBarProps) {
  return (
    <div
      data-testid="mp-results-cta-bar"
      className="relative w-full max-w-xl lg:max-w-2xl tv:max-w-4xl lg:[--mp-u:1.15] tv:[--mp-u:1.6] mx-auto px-[calc(16px*var(--mp-u,1))] pt-2 pb-[calc(12px*var(--mp-u,1))] min-h-[calc(84px*var(--mp-u,1))] flex flex-col justify-center gap-[calc(8px*var(--mp-u,1))]"
    >
      {(ready || nextModeChip) && (
        <div className={cn('flex items-center justify-between gap-2 min-h-[calc(40px*var(--mp-u,1))]', revealed && fx.cardIn)}>
          {ready ? (
            <MpReadyAvatars players={ready.players} ready={ready.ready} total={ready.total} t={t} className={cn(!revealed && 'invisible')} />
          ) : (
            <span />
          )}
          {nextModeChip && <div className={cn('shrink-0 min-w-0 max-w-[55%]', !revealed && 'invisible')}>{nextModeChip}</div>}
        </div>
      )}
      {footerShown ? (
        <div className={fx.footerUp}>{children}</div>
      ) : (
        <button
          type="button"
          onClick={onSkip}
          className="self-center min-h-[calc(64px*var(--mp-u,1))] rounded-full px-4 py-2 text-[calc(12px*var(--mp-u,1))] font-bold uppercase tracking-widest text-neo-white/60"
        >
          {t('mpUi.results.skipHint')}
        </button>
      )}
    </div>
  );
}
