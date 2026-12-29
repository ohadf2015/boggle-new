'use client';

import type { ReactNode } from 'react';
import { LogOut, PartyPopper, RotateCcw, Shuffle } from 'lucide-react';
import toast from 'react-hot-toast';
import posthog from '@/lib/analytics/lazyPosthog';
import { NeoButton } from '@/components/ui/button';
import { ResultsMoreTools } from '@/components/education/results/ResultsMoreTools';
import { trackResultsAction } from '@/components/education/results/trackResultsAction';
import type { ClassWinShare } from '@/lib/education/classWinShare';
import { cn } from '@/lib/utils';
import { shareWithFallback } from '@/utils/shareWithFallback';
import { PRESS, type Translate } from './eduLiveStyles';

/** The one primary on the wall: Practice these words, else Play again. */
export const PRIMARY_SIZE = cn(
  PRESS,
  'min-h-14 w-full px-4 py-2.5 normal-case tracking-normal text-xl @lg/results:px-6 @lg/results:text-2xl @5xl/results:text-3xl @[96rem]/results:min-h-20 @[96rem]/results:text-4xl'
);

/** Room controls and tools: a quiet row, so they never compete with the primary. */
export const QUIET_BUTTON = cn(
  PRESS,
  'inline-flex min-h-11 min-w-0 grow basis-32 items-center justify-center gap-1.5 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface px-3 text-center font-neo-display text-base font-bold normal-case text-edu-ink shadow-edu-lip-sm transition-[transform,box-shadow] duration-150 active:translate-y-[3px] active:shadow-none motion-reduce:transition-none @5xl/results:min-h-12 @5xl/results:text-lg @[96rem]/results:min-h-14 @[96rem]/results:text-2xl'
);

interface HostResultsActionsProps {
  t: Translate;
  onRematch?: () => void;
  onClose?: () => void;
  onExitRoom?: () => void;
  /** Practice is the primary, in the words panel, so Play again steps down to a quiet button. */
  practiceLeads: boolean;
  /** Tools for after class (share, certificates, reports), folded under More. */
  children: ReactNode;
}

/** What the teacher does next. Next game and End game stay in view: a teacher must never hunt for the exit. */
export function HostResultsActions({ t, onRematch, onClose, onExitRoom, practiceLeads, children }: HostResultsActionsProps) {
  const playAgain = () => {
    trackResultsAction('rematch', 'projector');
    onRematch?.();
  };
  const hasTools = Array.isArray(children) ? children.some(Boolean) : Boolean(children);

  return (
    <div data-testid="edu-results-actions" className="flex shrink-0 flex-col gap-2 @5xl/results:gap-3">
      {onRematch && !practiceLeads && (
        <NeoButton variant="livePrimary" data-testid="edu-results-play-again" data-results-primary="" onClick={playAgain} className={PRIMARY_SIZE}>
          <RotateCcw className="size-[0.9em]" aria-hidden="true" />
          {t('eduLiveRoom.hostResults.playAgain')}
        </NeoButton>
      )}
      {onRematch && practiceLeads && (
        <button type="button" data-testid="edu-results-play-again" onClick={playAgain} className={cn(QUIET_BUTTON, 'basis-auto grow-0')}>
          <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
          {t('eduLiveRoom.hostResults.playAgain')}
        </button>
      )}
      {(onClose || onExitRoom) && (
        <div data-testid="edu-results-room-controls" className="flex flex-wrap gap-2 @5xl/results:gap-3">
          {onClose && (
            <button type="button" data-testid="edu-results-next-mode" onClick={onClose} className={QUIET_BUTTON}>
              <Shuffle className="size-4 shrink-0" aria-hidden="true" />
              {t('eduLiveRoom.hostResults.nextMode')}
            </button>
          )}
          {onExitRoom && (
            <button type="button" data-testid="edu-results-end" onClick={onExitRoom} className={QUIET_BUTTON}>
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              {t('eduLiveRoom.hostResults.endGame')}
            </button>
          )}
        </div>
      )}
      {hasTools && (
        <ResultsMoreTools label={t('eduLiveRoom.hostResults.more')}>
          <div data-testid="edu-results-tertiary" className="flex flex-col gap-2 @5xl/results:gap-3">
            {children}
          </div>
        </ResultsMoreTools>
      )}
    </div>
  );
}

/** A name-free card of what the class did together. */
export function ShareClassWinButton({ share, label, copied }: { share: ClassWinShare; label: string; copied: string }) {
  const onShare = async () => {
    const result = await shareWithFallback({ title: share.title, text: `${share.text} `, url: share.url });
    if (result === 'copied') toast.success(copied);
    posthog.capture('brag_share_tapped', { surface: 'edu_class_win', kind: 'class', result });
  };
  return (
    <button type="button" data-testid="edu-results-share-class-win" onClick={onShare} className={cn(QUIET_BUTTON, 'basis-auto border-neo-lime text-edu-lime-ink')}>
      <PartyPopper className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </button>
  );
}
