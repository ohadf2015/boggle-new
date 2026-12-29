/**
 * Practice-mode telemetry — thin wrapper over PostHog `capture` for the
 * practice tree. Stable `practice_*` event names + snake_case property keys.
 *
 * Why a wrapper:
 * - Single grep target (`trackPractice*`) for compliance audits.
 * - Lets the funnel "tile tap → started → word_found × N → completed → chain"
 *   become computable in PostHog (none of these existed before).
 * - Never throws — analytics must not break gameplay.
 *
 * Mirrors `lib/drills/telemetry.ts` shape on purpose so the two trees share
 * dashboard ergonomics.
 */

import posthog from '@/lib/analytics/lazyPosthog';
import logger from '@/utils/logger';
import { stampFirstWinClockStart } from '@/lib/retention/firstWin';
import type { PracticeMode } from './practiceTutorialSteps';

type Capture = (event: string, props?: Record<string, unknown>) => void;

const safeCapture: Capture = (event, props) => {
  try {
    (posthog.capture as unknown as Capture)(event, props);
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      logger.debug('[practiceTelemetry] capture failed', { event, err });
    }
  }
};

interface ModeLocale {
  mode: PracticeMode;
  locale: string;
}

export function trackPracticeStarted(args: ModeLocale): void {
  // First-win-fast: practice is the FTUE's first game — start the clock so
  // `first_game_won` can carry time_to_first_win_sec.
  stampFirstWinClockStart();
  safeCapture('practice_started', {
    mode: args.mode,
    locale: args.locale,
  });
}

export interface PracticeWordFoundArgs extends ModeLocale {
  word: string;
  wordsFound: number;
}

export function trackPracticeWordFound(args: PracticeWordFoundArgs): void {
  safeCapture('practice_word_found', {
    mode: args.mode,
    locale: args.locale,
    word: args.word,
    words_found: args.wordsFound,
  });
}

export interface PracticeChainClickedArgs {
  fromMode: PracticeMode;
  /** null when the player has finished the chain (no next mode). */
  toMode: PracticeMode | null;
}

export function trackPracticeChainClicked(args: PracticeChainClickedArgs): void {
  safeCapture('practice_chain_clicked', {
    from_mode: args.fromMode,
    to_mode: args.toMode,
  });
}
