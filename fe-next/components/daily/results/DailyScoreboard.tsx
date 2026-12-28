'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { useDailyReveal, useMountedAfterReveal } from './reveal/DailyRevealContext';
import { REVEAL } from './reveal/revealSequence';
import { cn } from '@/lib/utils';
import { DailyResultsFrame } from './DailyResultsFrame';
import { DailyGuestAsk, useDailyGuestAskDue, type DailyGuestAskOptions } from './DailyGuestAsk';

export interface ScoreboardFold {
  id: string;
  title: string;
  summary?: ReactNode;
  icon?: ReactNode;
  /** Null drops the fold. */
  body: ReactNode;
}

export interface DailyScoreboardProps {
  /** 1. Outcome, score and today's rank. */
  hero: ReactNode;
  /** Who passed you and who is next, between the hero and the next step. */
  rivals?: ReactNode;
  /** 2. The one primary action. */
  primary: ReactNode;
  /** Guest sign-up ask under the next step. Omit on practice, which never asks. */
  guestAsk?: DailyGuestAskOptions;
  /** 3. Streak / tomorrow line. */
  hook?: ReactNode;
  /** 4. Today's board. */
  board?: ReactNode;
  /** Everything else, closed until tapped. */
  folds?: ScoreboardFold[];
  /** Rendered after the folds (ads). */
  footer?: ReactNode;
  testId?: string;
  className?: string;
  maxWidth?: 'lg:max-w-4xl' | 'lg:max-w-5xl';
}

function Fold({ fold }: { fold: ScoreboardFold }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  return (
    <div data-fold={fold.id}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setMounted(true);
        }}
        className="flex min-h-12 w-full items-center gap-2 px-3 py-2 text-start focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neo-cyan"
      >
        {fold.icon && <span aria-hidden className="shrink-0 text-neo-cyan">{fold.icon}</span>}
        <span className="shrink-0 text-sm font-black uppercase tracking-wide text-neo-white rtl:tracking-normal">{fold.title}</span>
        {fold.summary != null && <span className="min-w-0 flex-1 truncate text-xs font-semibold text-neo-white/60">{fold.summary}</span>}
        <ChevronDown aria-hidden className={cn('ms-auto h-5 w-5 shrink-0 text-neo-white/70 transition-transform', open && 'rotate-180')} />
      </button>
      {mounted && <div hidden={!open} className="px-3 pb-3">{fold.body}</div>}
    </div>
  );
}

/**
 * The one layout every daily results screen uses, in priority order:
 * hero, the single next step, the streak hook, today's board — then folds.
 */
export function DailyScoreboard({ hero, rivals, primary, guestAsk, hook, board, folds = [], footer, testId = 'daily-scoreboard', className, maxWidth }: DailyScoreboardProps) {
  const shown = folds.filter((f) => f.body != null && f.body !== false);
  const reveal = useDailyReveal();
  const late = useMountedAfterReveal();
  // The card stays still (big layer); its arrow chip lands inside NextQuestCta on this beat.
  const enter = reveal.inProvider && reveal.active && !late;
  const primaryIn = !enter || reveal.stage >= REVEAL.details;
  const askDue = useDailyGuestAskDue() && guestAsk !== undefined;
  const rivalsGroup = rivals && <div data-scoreboard-group="rivals" className="w-full empty:hidden">{rivals}</div>;
  const aside = board || shown.length > 0 || footer ? (
    <>
      {board && <div data-scoreboard-group="board" className="w-full">{board}</div>}
      {shown.length > 0 && (
        <div data-testid="scoreboard-folds" className="w-full divide-y-2 divide-neo-black rounded-neo border-3 border-neo-black bg-neo-navy-light shadow-hard-sm">
          {shown.map((f) => <Fold key={f.id} fold={f} />)}
        </div>
      )}
      {footer}
    </>
  ) : undefined;
  return (
    <DailyResultsFrame testId={testId} className={className} gap="gap-3" maxWidth={maxWidth} aside={aside}>
      <div data-scoreboard-group="hero" className="w-full">{hero}</div>
      {!askDue && rivalsGroup}
      <div data-scoreboard-group="primary" data-results-primary data-entrance={enter ? (primaryIn ? 'in' : 'waiting') : undefined} className="w-full">
        {primary}
      </div>
      {askDue && guestAsk && <div data-scoreboard-group="guest-ask" className="w-full empty:hidden"><DailyGuestAsk {...guestAsk} /></div>}
      {/* The race moves under the ask, so the next game and the ask both stay on the first phone screen. */}
      {askDue && rivalsGroup}
      {hook && <div data-scoreboard-group="hook" className="w-full">{hook}</div>}
    </DailyResultsFrame>
  );
}

export default DailyScoreboard;
