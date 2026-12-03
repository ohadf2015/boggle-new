'use client';

import { Search } from 'lucide-react';
import React from 'react';
import { AdaptiveMotion } from '@/components/motion/AdaptiveMotion';
import { useClassroomBoard } from '@/components/education/live/classroomBoard';

interface FeedbackLegendProps {
  t: (key: string) => string;
  /** Phones: the clue caption is using this line. */
  hideOnCramped?: boolean;
}

export const FeedbackLegend: React.FC<FeedbackLegendProps> = ({ t, hideOnCramped = false }) => {
  const label = useClassroomBoard() ? 'text-edu-ink' : 'text-neo-white';
  return (
  <AdaptiveMotion.div
    key="feedback-legend"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.15 }}
    className={hideOnCramped ? "flex items-center justify-center gap-2 mt-1 text-[10px] sm:text-xs cramped:hidden" : "flex items-center justify-center gap-2 mt-1 text-[10px] sm:text-xs"}
    data-testid="clue-legend"
  >
    <span className="flex items-center gap-1">
      <span className="w-3 h-3 sm:w-4 sm:h-4 bg-emerald-400 rounded border border-neo-black"></span>
      <span className={label}>{t('wordHunt.feedback.correct')}</span>
    </span>
    <span className="flex items-center gap-1">
      <span className="w-3 h-3 sm:w-4 sm:h-4 bg-amber-400 rounded border border-neo-black"></span>
      <span className={label}>{t('wordHunt.feedback.wrongPlace')}</span>
    </span>
    <span className="flex items-center gap-1">
      <span className="w-3 h-3 sm:w-4 sm:h-4 bg-slate-500 rounded border border-neo-black"></span>
      <span className={label}>{t('wordHunt.feedback.notInWord')}</span>
    </span>
  </AdaptiveMotion.div>
  );
};

interface KnownLettersDisplayProps {
  /** Letters in the word whose place is still unknown, each once, with how many copies are unplaced. */
  letters: readonly { letter: string; count: number }[];
  /** No clues revealed yet → prompt the player to spell board words. */
  noCluesYet?: boolean;
  /** The empty-state line. */
  cue: string;
  t: (key: string) => string;
  /** Phones: keep the space but let the spends-a-try warning sit on top. */
  hideOnCramped?: boolean;
}

export const KnownLettersDisplay: React.FC<KnownLettersDisplayProps> = ({ letters, noCluesYet, cue, t, hideOnCramped = false }) => {
  const classroom = useClassroomBoard();
  return (
  <AdaptiveMotion.div
    key="known-letters"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.15 }}
    className={hideOnCramped ? "flex flex-col items-center gap-0.5 mt-0.5 cramped:invisible" : "flex flex-col items-center gap-0.5 mt-0.5"}
  >
    {/* Empty-state cue: the blank boxes don't explain themselves, so when no
        clue has been revealed yet we say HOW to reveal them — spell words on the
        grid. This is the in-context rule (tutorials get ignored). */}
    {noCluesYet && (
      <span
        data-testid="clue-empty-cue"
        className={classroom ? 'text-[10px] sm:text-xs font-bold text-edu-cyan-ink animate-pulse text-center leading-snug' : 'text-[10px] sm:text-xs font-bold text-neo-cyan animate-pulse text-center leading-snug'}
        role="status"
        aria-live="polite"
      >
        <Search aria-hidden="true" className="inline h-3.5 w-3.5 me-1 -mt-0.5" />{cue}
      </span>
    )}
    {letters.length > 0 && (
      <AdaptiveMotion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-1 text-[10px] sm:text-xs"
      >
        <span className={classroom ? 'text-edu-yellow-ink font-bold' : 'text-amber-300 font-bold'}>
          {t('wordHunt.survival.knownLetters')}
        </span>
        <div data-testid="wrong-spot-letters" className="flex gap-0.5">
          {letters.map(({ letter, count }) => (
            <span
              key={letter}
              data-testid="wrong-spot-letter"
              className="relative w-7 h-7 cramped:w-5 cramped:h-5 flex items-center justify-center bg-amber-400 border-2 border-neo-black rounded text-neo-black font-black text-sm cramped:text-xs"
            >
              {letter}
              {count > 1 && <sub data-testid="wrong-spot-count" className="absolute -bottom-1 -end-1 rounded-full bg-neo-black px-0.5 text-[8px] leading-tight text-neo-white">{count}</sub>}
            </span>
          ))}
        </div>
      </AdaptiveMotion.div>
    )}
  </AdaptiveMotion.div>
  );
};
