import { setPostHogSuperProps, setPostHogUserProps, setPostHogUserPropsOnce } from '@/utils/posthogEngagement';
import posthog from '@/lib/analytics/lazyPosthog';
import { trackGrowthEvent } from './core';
import { engineModeFor } from './game';

/**
 * Track achievement earned
 */
export const trackAchievement = (achievementId: string, tier?: string): void => {
  trackGrowthEvent('achievement_earned', {
    achievementId,
    achievementTier: tier,
  });
};

/**
 * Track streak milestone
 */
export const trackStreakMilestone = (streakDays: number): void => {
  // Only track milestones at 3, 7, 14, 30 days
  const milestones = [3, 7, 14, 30, 50, 100];

  if (milestones.includes(streakDays)) {
    trackGrowthEvent('streak_milestone', { streakDays });
  }
};

/**
 * Track game completion
 */
export const trackGameCompletion = (
  isWinner: boolean,
  score: number,
  wordCount: number,
  isFirstGame: boolean,
  gameMode?: string
): void => {
  const mode = gameMode || 'unknown';
  if (isWinner && !isFirstGame) {
    trackGrowthEvent('streak_continued', { score, wordCount, mode, gameMode: mode });
  }
};

/**
 * Track adventure level events
 */
export const trackAdventureLevel = (
  action: 'start' | 'pass' | 'fail' | 'quit',
  world: number,
  level: number,
  extras: Record<string, unknown> = {}
): void => {
  const eventMap = {
    start: 'adventure_level_start' as const,
    pass: 'adventure_level_pass' as const,
    fail: 'adventure_level_fail' as const,
    quit: 'adventure_quit' as const,
  };
  trackGrowthEvent(eventMap[action], { ...extras, world, level });
};

/**
 * Track mode selection from home screen
 */
export const trackModeSelected = (mode: string, fromScreen: string = 'home'): void => {
  trackGrowthEvent('mode_selected', {
    gameMode: mode,
    fromScreen,
    engineMode: engineModeFor(mode),
  });
};

/**
 * Track first use of a feature (deduplicated in localStorage)
 */
export const trackFeatureFirstUse = (feature: string): void => {
  if (typeof window === 'undefined') return;
  const key = `lexiclash_first_use_${feature}`;
  if (localStorage.getItem(key)) return;
  localStorage.setItem(key, '1');
  trackGrowthEvent('feature_first_use', { feature });
};

/**
 * Track daily puzzle engagement
 */
export const trackDailyPuzzle = (
  action: 'opened' | 'completed',
  puzzleType: string,
  extras: Record<string, unknown> = {}
): void => {
  trackGrowthEvent(
    action === 'opened' ? 'daily_puzzle_opened' : 'daily_puzzle_completed',
    { ...extras, puzzleType }
  );
};

/**
 * Track hint usage
 */
export const trackHintUsed = (mode: string, hintType: string = 'standard'): void => {
  trackGrowthEvent('hint_used', { gameMode: mode, hintType });
};

/** Modal action discriminator for funnel analysis. */
export type ModalAction = 'shown' | 'dismissed' | 'confirmed';

/**
 * Track modal shown / dismissed / confirmed (quit-confirm, streak-broken, etc).
 * Single event + action discriminator → clean PostHog funnels.
 */
export const trackModalInteraction = (
  modalId: string,
  action: ModalAction,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('modal_interaction', { modalId, action, ...extras });
};

/**
 * Dead-time detected — fires once per round when user is idle past threshold.
 * Signal for engagement friction (stuck, distracted, or interface issue).
 */
export const trackDeadTime = (
  gameMode: string,
  thresholdMs: number,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('dead_time_detected', { gameMode, thresholdMs, ...extras });
};

/**
 * Landing-page CTA click. Used to diagnose the visitor → onboarding_started
 * gap (88 of 95 visitors drop pre-onboarding). `cta` is a stable id for the
 * surface (e.g. 'mode_card', 'hero_play'); extras carry disambiguators
 * (mode, variant) for breakdowns.
 */
export const trackLandingCtaClick = (
  cta: string,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('landing_cta_clicked', { ...extras, cta });
};


/**
 * Track UI language switches. Registers `locale` as a PostHog super prop so
 * all subsequent events auto-carry it — critical for per-locale cohorting.
 * Also writes last-touch + first-touch person props.
 */

export const trackLanguageChanged = (from: string, to: string): void => {
  if (from === to) return;
  trackGrowthEvent('language_changed', { from, to });
  setPostHogSuperProps({ locale: to });
  setPostHogUserProps({ locale_last_used: to });
  setPostHogUserPropsOnce({ locale_first_used: to });
};

/**
 * Tier-position-panel exposure. Fires once per panel mount per session.
 * Powers the `tier-position-panel` experiment uplift analysis on /leaderboard.
 */
export const trackTierPositionViewed = (props: {
  tier_id: string;
  rank_in_tier: number;
  tier_population: number;
  percentile: number;
  season_id: number | null;
}): void => {
  try {
    posthog.capture('tier_position_viewed', props);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Click on a peer row inside TierPositionPanel. Tracks whether the
 * social-comparison piece converts into /player/[id] visits.
 */
export const trackTierPeerClicked = (props: {
  tier_id: string;
  peer_rank_in_tier: number;
  was_above: boolean;
}): void => {
  try {
    posthog.capture('tier_peer_clicked', props);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * 50% / 90% progress milestone within current tier. Caller dedupes
 * per session (use a ref guard at the call site).
 */
export const trackTierProgressionMilestone = (props: {
  tier_id: string;
  milestone_pct: 50 | 90;
  score: number;
}): void => {
  try {
    posthog.capture('tier_progression_milestone', props);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Highlight reel start — fires when the user opens the highlights generator.
 * `topEpicness` is the max epicness score of all clips in the buffer.
 * `clipCount` is how many clips are available to pick from.
 */
export const trackHighlightStart = (payload: {
  topEpicness: number;
  clipCount: number;
}): void => {
  try {
    posthog.capture('highlight_started', payload);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Highlight reel skip — fires when the user skips a clip during playback.
 * `clipIndex` is the position in the reel (0-indexed).
 * `elapsedMs` is how long they watched before skipping.
 */
export const trackHighlightSkipped = (payload: {
  clipIndex: number;
  elapsedMs: number;
}): void => {
  try {
    posthog.capture('highlight_skipped', payload);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Highlight buffer overflow — fires when the clip buffer exceeds max capacity.
 * `eventsDropped` is how many clips were discarded to make room.
 */
export const trackHighlightBufferOverflow = (payload: {
  eventsDropped: number;
}): void => {
  try {
    posthog.capture('highlight_buffer_overflow', payload);
  } catch {
    // PostHog not initialized — silent
  }
};
