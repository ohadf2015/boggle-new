'use client';

import React from 'react';
import { m } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SPRING_PRESETS } from '@/lib/animation/presets';
import type { FeedbackType } from '../types';

export interface HuntFeedbackPillProps {
  seq: number;
  type: FeedbackType | null;
  message: string;
  word: string | null;
  calm: boolean;
  /** A verdict that arrived after the stage moved on to the next word: only the pill can show it. */
  late?: boolean;
}

function tone(type: FeedbackType): string {
  if (type === 'valid-word') return 'bg-neo-lime/15 text-neo-lime';
  return 'bg-neo-red/15 text-neo-red';
}

// The word stage already shows these with their reason.
const SHOWN_ON_STAGE: ReadonlySet<FeedbackType> = new Set(['too-short', 'too-long', 'not-on-board', 'not-in-dictionary', 'duplicate', 'unavailable']);

/** Keyed by seq with no exit: a new result swaps in the same frame instead of queueing behind the old one. */
export function HuntFeedbackPill({ seq, type, message, word, calm, late = false }: HuntFeedbackPillProps) {
  return (
    <div data-testid="hunt-feedback-row" className="shrink-0 h-6 flex items-center justify-center">
      {type && message && type !== 'target-found' && (late || !SHOWN_ON_STAGE.has(type)) && (
        <m.div
          key={seq}
          data-testid="hunt-feedback-pill"
          data-type={type}
          role={SHOWN_ON_STAGE.has(type) ? undefined : 'status'}
          initial={calm ? false : { y: -6, scale: 0.7 }}
          animate={{ y: 0, scale: 1 }}
          transition={SPRING_PRESETS.entrance}
          className={cn('max-w-full truncate text-xs font-bold px-2.5 py-0.5 rounded-full', tone(type))}
        >
          {word && <span className="font-black uppercase tracking-wider me-1">{word}</span>}
          {message}
        </m.div>
      )}
    </div>
  );
}

export default HuntFeedbackPill;
