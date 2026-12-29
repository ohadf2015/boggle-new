import { useEffect, useRef, useState } from 'react';
import posthog from '@/lib/analytics/lazyPosthog';
import { trackGrowthEvent, trackModeSelected } from '@/utils/growthTracking';
import type { RoundFailure } from './quickRoundRequest';
import type { ModeSelection, QuickMode, QuickRoundConfig, QuickRoundResult, QuickSubmitOutcome } from './types';

/** Furthest funnel step of the in-flight round attempt — the `step` property
 * of quick_play_bail. A player who leaves is reported at the last step they
 * reached. */
type QuickPlayBailStep = 'mode_selected' | 'board_loading' | 'board_loaded' | 'round_started';

/** The round a step belongs to. */
interface RoundRef {
  mode: QuickMode;
  roundIndex: number;
}

/**
 * Every event between picking a mode and finishing the round. Each step also
 * moves the bail marker, so an event can never drift from the step a leaving
 * player is reported at. Safe to call from any callback: the object is stable.
 */
function createRoundFunnel() {
  let bail: (RoundRef & { step: QuickPlayBailStep }) | null = null;
  const reach = (step: QuickPlayBailStep, { mode, roundIndex }: RoundRef) => {
    bail = { step, mode, roundIndex };
  };

  return {
    modeSelected(round: RoundRef, selection: ModeSelection, hasChallenge: boolean) {
      posthog.capture('quick_play_mode_selected', { mode: selection, method: 'tap', roundIndex: round.roundIndex });
      if (selection === 'random' && !hasChallenge) {
        posthog.capture('quick_play_mode_selected', { ...round, method: 'random' });
      }
      /* The growth: funnel reads this one, not the raw capture above. Sent
         before the marker moves, so a bail at 'mode_selected' always has its
         mode_selected twin. */
      trackModeSelected(round.mode, 'quick_play');
      reach('mode_selected', round);
    },
    boardLoading(round: RoundRef) {
      posthog.capture('quick_play_board_fetch_started', { ...round });
      trackGrowthEvent('board_fetch_started', { gameMode: round.mode, roundIndex: round.roundIndex });
      reach('board_loading', round);
    },
    boardLoaded(round: RoundRef, durationMs: number) {
      posthog.capture('quick_play_board_fetch_succeeded', { ...round, durationMs });
      reach('board_loaded', round);
    },
    boardFailed(round: RoundRef, failure: RoundFailure) {
      posthog.capture('quick_play_board_fetch_failed', { ...round, ...failure });
    },
    roundStarted(round: RoundRef, config: QuickRoundConfig, variant?: string) {
      const mode = config.mode ?? round.mode;
      const { roundIndex } = round;
      const { durationSec } = config;
      posthog.capture('quick_play_round_started', { mode, roundIndex, durationSec, ...(variant ? { variant } : {}) });
      trackGrowthEvent('round_started', { gameMode: mode, roundIndex, durationSec });
      reach('round_started', round);
    },
    /** The round is over: leaving from here on is not a bail. */
    roundEnded() {
      bail = null;
    },
    roundCompleted(result: QuickRoundResult, outcome: QuickSubmitOutcome, roundIndex: number) {
      const { mode, scorePct } = result;
      posthog.capture('quick_play_round_completed', {
        mode,
        scorePct,
        coins: outcome.coins,
        xp: outcome.xp,
        percentile: outcome.percentileToday,
        luck: outcome.luck?.tier ?? null,
        roundIndex,
      });
      trackGrowthEvent('round_completed', { gameMode: mode, scorePct, roundIndex });
    },
    /** Fired once per exit: pagehide and unmount can both arrive. */
    left() {
      if (!bail) return;
      const event = bail;
      bail = null;
      posthog.capture('quick_play_bail', { ...event });
    },
  };
}

export function useRoundFunnel() {
  const [funnel] = useState(createRoundFunnel);
  const funnelRef = useRef(funnel);
  useEffect(() => {
    const { left } = funnelRef.current;
    const onPageHide = (e: PageTransitionEvent) => {
      // persisted = entering the bfcache, not leaving — the player may return.
      if (!e.persisted) left();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      // Unmount = left Quick Play (quit, back nav, mode switch).
      left();
    };
  }, []);
  return funnel;
}
