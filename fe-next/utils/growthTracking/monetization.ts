import { trackGrowthEvent } from './core';

/**
 * Rewarded-ad funnel: surface = which UI showed the CTA.
 * Fires when the button/modal is rendered for the user (before click).
 */
export const trackRewardedAdOffered = (
  surface: string,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('rewarded_ad_offered', { surface, ...extras });
};

/**
 * Rewarded-ad success: reward granted. `platform` is the ad network that served.
 */
export const trackRewardedAdWatched = (
  platform: string,
  reward: number,
  surface?: string,
): void => {
  trackGrowthEvent('rewarded_ad_watched', { platform, reward, surface });
};

/**
 * Rewarded-ad dismiss/error: no reward granted. `reason` classifies drop-off.
 */
export const trackRewardedAdDeclined = (
  reason: string,
  platform?: string,
  surface?: string,
): void => {
  trackGrowthEvent('rewarded_ad_declined', { reason, platform, surface });
};

/** Stages of the native rewarded-ad lifecycle (useAdMob.showRewarded). */
export type RewardedLifecycleStage =
  | 'prepare_start'
  | 'prepare_resolved'
  | 'show_called'
  | 'show_resolved'
  | 'rewarded'
  | 'dismissed'
  | 'failed_to_show'
  | 'failed_to_load'
  | 'prepare_timeout'
  | 'safety_timeout'
  | 'visibility_reconcile';

/**
 * Breadcrumb one stage of the native rewarded-ad lifecycle. Fires on every
 * transition so production traffic can pinpoint where a "stuck ad / no reward"
 * session stalls — e.g. reaches `rewarded` but never `dismissed` (the X tap
 * isn't tearing the ad down), or hits `safety_timeout` (nothing fired at all).
 */
export const trackRewardedLifecycle = (
  stage: RewardedLifecycleStage,
  surface: string,
): void => {
  trackGrowthEvent('rewarded_ad_lifecycle', { stage, surface });
};

/** Age-gate prompt funnel stages (AgeGatePromptWrapper). */
export type AgeGateStage = 'shown' | 'declared' | 'dismissed';

export const trackAgeGate = (stage: AgeGateStage): void => {
  trackGrowthEvent('age_gate', { stage });
};

/** Stages of the native interstitial-ad lifecycle (useAdMob.showInterstitial). */
export type InterstitialLifecycleStage =
  | 'eligible'        // passed the frequency/cap gate — an ad will be attempted
  | 'prepare_start'   // warm slot empty → cold-loading at show time
  | 'prepare_resolved'
  | 'no_fill'         // still not ready after (cold) prepare → skip show, slot preserved
  | 'show_called'     // AdMob.showInterstitial() invoked (native Activity about to front)
  | 'show_resolved'   // showInterstitial() promise resolved (the show call returned)
  | 'dismissed'       // Dismissed event — user closed the ad, Activity torn down
  | 'failed_to_show'
  | 'failed_to_load'
  | 'safety_timeout'  // no terminal event fired within the safety window
  | 'visibility_reconcile' // WebView came back but Dismissed never arrived
  | 'error';          // showInterstitial() threw

/**
 * Breadcrumb one stage of the native interstitial-ad lifecycle. Fires on every
 * transition so production traffic can pinpoint the "interstitials show blank
 * screens" report: e.g. reaching `show_called` then `dismissed` cleanly (so a
 * blank is the WebView failing to repaint after teardown), vs `no_fill` /
 * `failed_to_show` (the ad surface itself never filled), vs `safety_timeout`
 * (the native ad stalled and fired nothing). Mirrors trackRewardedLifecycle.
 */
export const trackInterstitialLifecycle = (
  stage: InterstitialLifecycleStage,
): void => {
  trackGrowthEvent('interstitial_ad_lifecycle', { stage });
};
