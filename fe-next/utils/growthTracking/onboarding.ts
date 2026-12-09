import { trackGrowthEvent } from './core';
import type { OnboardingStep } from './events';

/**
 * PLAY → onboarding hand-off request. Fires from PageClient.handleStartOnboarding
 * the moment a landing PLAY click reaches the handler — BEFORE OnboardingFlow
 * mounts (its chunk is lazy-loaded, so a gap here means the flow never rendered).
 * Splits the landing_cta_clicked → onboarding_started leak three ways:
 *   cta_clicked − open_requested = clicks that never reached the handler
 *     (native <a href> navigation fall-through — the mounted-gate signature);
 *   open_requested − onboarding_started = handler ran but the flow never
 *     mounted (lazy-chunk load failure, render crash, route guard);
 *   started − skipped/completed = the flow opened, then the user bailed.
 * Auto-open entries (?room= / ?next= / CrazyGames) bypass the PLAY CTA and do
 * NOT fire this — they never emit landing_cta_clicked, so including them would
 * corrupt the subtraction.
 */
export const trackOnboardingOpenRequested = (
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('onboarding_open_requested', extras);
};

/**
 * Onboarding funnel — fires once on mount of OnboardingFlow.
 * Paired with `onboarding_step_completed` to build FTUE funnel in PostHog.
 */
export const trackOnboardingStart = (extras: Record<string, unknown> = {}): void => {
  trackGrowthEvent('onboarding_started', extras);
};

/** Onboarding step completion — fires as the user advances through the FTUE. */
export const trackOnboardingStep = (
  step: OnboardingStep,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('onboarding_step_completed', { step, ...extras });
};

/**
 * Onboarding tutorial activation — fires on first word found per attempt.
 * `attemptNumber` preserves retry-loop signal (1 = first try; >1 = after score-reveal retry).
 */
export const trackOnboardingFirstWord = (
  word: string,
  attemptNumber: number,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('onboarding_first_word_found', { word, attemptNumber, ...extras });
};

/**
 * Onboarding completed — fires when the user reaches the mode-fork (FTUE
 * fully done). Caller passes `step_count` (how many steps fired) and
 * `duration_ms` so PostHog can render a completion-rate funnel + median
 * time-to-onboard. Pair with `onboarding_started` for the conversion
 * denominator.
 */
export const trackOnboardingCompleted = (
  extras: { step_count: number; duration_ms: number } & Record<string, unknown>,
): void => {
  trackGrowthEvent('onboarding_completed', extras);
};

/**
 * Onboarding skipped — fires when the user bails (closes/skips) before
 * reaching the mode-fork. `at_step` carries the last step they saw so we
 * can spot drop-off hotspots, `duration_ms` measures patience.
 */
export const trackOnboardingSkipped = (
  extras: { at_step: OnboardingStep | 'unknown'; duration_ms: number } & Record<string, unknown>,
): void => {
  trackGrowthEvent('onboarding_skipped', extras);
};

/**
 * Onboarding quick-play — fires when the user takes the FTUE fast lane that
 * lands them in an auto-started practice game with zero extra taps: the
 * one-screen quickStart PLAY, the "Skip → Play Now" escape on any FTUE step,
 * or style-step completion. `source` discriminates which entry fired it.
 * This is the D1-retention experiment metric — pair with the return_visit
 * funnel from t_cce75cc7.
 *
 * Does NOT fire when "Skip → Play Now" is used while a room invite is
 * pending — that exit lands in the room, not practice, and is tracked via
 * `trackInviteConsumed({ path: 'quick_play' })` instead.
 */
export const trackOnboardingQuickPlay = (
  extras: { source: 'quick_start' | 'ftue_skip' | 'style_complete' } & Record<string, unknown>,
): void => {
  trackGrowthEvent('onboarding_quick_play', extras);
};

export type FirstSessionDailyVariant = 'first_session' | 'daily_open' | 'already_played';

/**
 * First-session Daily pitch — shown on PracticeResults after the FTUE
 * auto-start game. Pair `first_session_daily_shown` → `_clicked` with
 * next-day `return_visit` to measure the D1 lift.
 */
export const trackFirstSessionDailyShown = (
  extras: { variant: FirstSessionDailyVariant } & Record<string, unknown>,
): void => {
  trackGrowthEvent('first_session_daily_shown', extras);
};

export const trackFirstSessionDailyClicked = (
  extras: { variant: FirstSessionDailyVariant } & Record<string, unknown>,
): void => {
  trackGrowthEvent('first_session_daily_clicked', extras);
};
