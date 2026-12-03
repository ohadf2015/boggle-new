'use client';

import React from 'react';
import type { LetterFeedback } from '@/utils/wordHuntFeedback';

type TFn = (key: string, params?: Record<string, string | number>) => string;

/** `feedback` holds only what this word newly taught; `anyHit` says whether it touched the word at all. */
export function clueCaption(feedback: readonly LetterFeedback[], anyHit = false): { key: string; params?: Record<string, string | number> } {
  const hits = feedback.filter((f) => f.feedback === 'green' || f.feedback === 'yellow');
  if (hits.length === 0 && anyHit) return { key: 'wordHunt.survival.clueCaption.nothingNew' };
  const green = hits.filter((f) => f.feedback === 'green').length;
  if (hits.length === 0) return { key: 'wordHunt.survival.clueCaption.none' };
  if (hits.length === 1) {
    return { key: green ? 'wordHunt.survival.clueCaption.oneGreen' : 'wordHunt.survival.clueCaption.oneYellow', params: { letter: hits[0].letter.toUpperCase() } };
  }
  return green
    ? { key: 'wordHunt.survival.clueCaption.many', params: { count: hits.length, green } }
    : { key: 'wordHunt.survival.clueCaption.manyNoneInPlace', params: { count: hits.length } };
}

const TONE: Record<string, string> = {
  green: 'text-emerald-400',
  yellow: 'text-amber-400',
  none: 'text-neo-white/80',
};

export function ClueCaption({ feedback, anyHit = false, t }: { feedback: readonly LetterFeedback[]; anyHit?: boolean; t: TFn }) {
  const { key, params } = clueCaption(feedback, anyHit);
  const tone = key.endsWith('none') || key.endsWith('nothingNew') ? 'none' : feedback.some((f) => f.feedback === 'green') ? 'green' : 'yellow';
  return (
    <span
      data-testid="clue-caption"
      role="status"
      aria-live="polite"
      className={`text-center text-xs sm:text-sm leading-tight font-black animate-neo-pop ${TONE[tone]}`}
    >
      {t(key, params)}
    </span>
  );
}
