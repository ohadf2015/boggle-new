'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { cn } from '@/lib/utils';
import type { BoardFitEstimate } from '@/lib/education/boardFit';

type T = (key: string, params?: Record<string, string | number>) => string;

const ACTION =
  'flex min-h-12 w-full items-center justify-center rounded-neo border-[3px] border-neo-black px-4 py-2 text-center font-neo-display text-base font-black uppercase leading-tight text-neo-black [overflow-wrap:anywhere] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-neo-cyan transition-transform duration-100 motion-safe:active:translate-y-0.5';
const MAX_CHIPS = 8;

export interface LobbyBoardFitNoteProps {
  fit: BoardFitEstimate;
  /** Null when the list has no meanings to quiz. */
  onQuiz: (() => void) | null;
  /** Null when the board is already the big one. */
  onBigBoard: (() => void) | null;
  onKeep: () => void;
  t: T;
}

/** A board game was picked for a list whose long words rarely fit on one board: say so before GO LIVE, with a way out. */
export function LobbyBoardFitNote({ fit, onQuiz, onBigBoard, onKeep, t }: LobbyBoardFitNoteProps) {
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    trackGrowthEvent('lobby_board_fit_viewed', { fit: fit.fit, total: fit.total, offer: onQuiz ? 'quiz' : onBigBoard ? 'big_board' : 'none' });
  }, [fit.fit, fit.total, onQuiz, onBigBoard]);
  const act = (action: 'quiz' | 'big_board' | 'keep', run: () => void) => () => {
    trackGrowthEvent('lobby_board_fit_completed', { action, fit: fit.fit, total: fit.total });
    run();
  };
  const chips = fit.rarelyOnBoard.slice(0, MAX_CHIPS);
  const more = fit.rarelyOnBoard.length - chips.length;
  return (
    <section
      data-testid="lobby-board-fit-note"
      aria-labelledby="lobby-board-fit-title"
      className="flex flex-col gap-3 rounded-neo-lg border-[3px] border-neo-black bg-edu-surface p-4 text-edu-ink shadow-hard"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-edu-pink-ink" strokeWidth={2.5} />
        <div className="min-w-0">
          <h3 id="lobby-board-fit-title" className="font-neo-display text-lg font-black leading-tight">
            {t('eduShell.host.boardFit.title', { fit: fit.fit, total: fit.total })}
          </h3>
          <p className="mt-1 font-neo-body text-sm font-bold text-edu-ink/80">{t('eduShell.host.boardFit.body')}</p>
        </div>
      </div>
      {chips.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label={t('eduShell.host.boardFit.longLabel')}>
          {chips.map((w) => (
            <li key={w} className="rounded-neo border-2 border-neo-black bg-neo-pink/20 px-2 py-0.5 font-neo-body text-xs font-black uppercase">
              {w}
            </li>
          ))}
          {more > 0 ? <li className="px-1 py-0.5 font-neo-body text-xs font-black">{t('eduShell.host.boardFit.more', { count: more })}</li> : null}
        </ul>
      ) : null}
      <div className="flex flex-col gap-2 @2xl/setup:flex-row">
        {onQuiz ? (
          <button type="button" data-testid="lobby-board-fit-quiz" onClick={act('quiz', onQuiz)} className={cn(ACTION, 'bg-neo-lime shadow-edu-lip-sm')}>
            {t('eduShell.host.boardFit.quiz')}
          </button>
        ) : onBigBoard ? (
          <button type="button" data-testid="lobby-board-fit-big" onClick={act('big_board', onBigBoard)} className={cn(ACTION, 'bg-neo-lime shadow-edu-lip-sm')}>
            {t('eduShell.host.boardFit.bigBoard')}
          </button>
        ) : null}
        <button type="button" data-testid="lobby-board-fit-keep" onClick={act('keep', onKeep)} className={cn(ACTION, 'bg-neo-cream shadow-edu-lip-sm')}>
          {t('eduShell.host.boardFit.keep')}
        </button>
      </div>
    </section>
  );
}

export default LobbyBoardFitNote;
