/**
 * Growth Tracking Utilities
 * Analytics events for measuring viral coefficient and user engagement
 */

export type { GrowthEvent, OnboardingStep, GrowthEventData } from './events';
export {
  getReferralSource,
  nextSignupImpressionSeq,
  trackGrowthEvent,
  setAnalyticsIdentity,
  getAnalyticsIdentity,
} from './core';
export {
  trackShare,
  getGrowthMetricsSummary,
  generateReferralCode,
  getShareUrlWithTracking,
  trackAnalyticsEvent,
  trackGuestJoin,
  trackGuestGameComplete,
  trackPageView,
} from './acquisition';
export type { ShareMethod } from './acquisition';
export {
  trackSignupFunnel,
  SIGNUP_SOURCE_PENDING_KEY,
  latchSignupSource,
  peekSignupSource,
  consumeSignupSource,
  trackSignupPromptClicked,
  trackSignupFailed,
  consumePendingSignupCompletion,
  trackSignupCompleted,
  SIGNUP_COUNTED_KEY,
  SIGNUP_RECENT_WINDOW_MS,
  isRecentAccount,
  isSignupCounted,
  maybeTrackSignupCompleted,
} from './signup';
export {
  GAME_COMPLETED_SIGNAL,
  markGameCompletedSignal,
  getLastGameCompletedAt,
  isPostGameCompleted,
  __resetGameCompletedSignalForTests,
  markFirstGameActivation,
  engineModeFor,
  trackGameStart,
  trackGameEnd,
  trackGameError,
} from './game';
export {
  trackAchievement,
  trackStreakMilestone,
  trackGameCompletion,
  trackAdventureLevel,
  trackModeSelected,
  trackFeatureFirstUse,
  trackDailyPuzzle,
  trackHintUsed,
  trackModalInteraction,
  trackDeadTime,
  trackLandingCtaClick,
  trackLanguageChanged,
  trackTierPositionViewed,
  trackTierPeerClicked,
  trackTierProgressionMilestone,
  trackHighlightStart,
  trackHighlightSkipped,
  trackHighlightBufferOverflow,
} from './misc';
export type { ModalAction } from './misc';
export {
  trackRewardedAdOffered,
  trackRewardedAdWatched,
  trackRewardedAdDeclined,
  trackRewardedLifecycle,
  trackAgeGate,
  trackInterstitialLifecycle,
} from './monetization';
export type { RewardedLifecycleStage, AgeGateStage, InterstitialLifecycleStage } from './monetization';
export {
  trackOnboardingOpenRequested,
  trackOnboardingStart,
  trackOnboardingStep,
  trackOnboardingFirstWord,
  trackOnboardingCompleted,
  trackOnboardingSkipped,
  trackOnboardingQuickPlay,
  trackFirstSessionDailyShown,
  trackFirstSessionDailyClicked,
} from './onboarding';
export type { FirstSessionDailyVariant } from './onboarding';
export {
  trackInviteLanded,
  trackInviteTutorialStarted,
  trackInviteTutorialWordFound,
  trackInviteTutorialSkipped,
  trackInviteConsumed,
  trackInviteRoomDead,
  trackInviteRedirectFired,
  trackPracticePendingBannerClicked,
} from './invite';

import {
  trackGrowthEvent,
  getReferralSource,
} from './core';
import {
  trackShare,
  getGrowthMetricsSummary,
  generateReferralCode,
  getShareUrlWithTracking,
  trackAnalyticsEvent,
  trackGuestJoin,
  trackGuestGameComplete,
  trackPageView,
} from './acquisition';
import {
  trackSignupFunnel,
} from './signup';
import {
  trackGameStart,
  trackGameEnd,
} from './game';
import {
  trackAchievement,
  trackStreakMilestone,
  trackGameCompletion,
  trackAdventureLevel,
  trackModeSelected,
  trackFeatureFirstUse,
  trackDailyPuzzle,
  trackHintUsed,
  trackLandingCtaClick,
  trackLanguageChanged,
  trackModalInteraction,
  trackDeadTime,
} from './misc';
import {
  trackRewardedAdOffered,
  trackRewardedAdWatched,
  trackRewardedAdDeclined,
} from './monetization';
import {
  trackOnboardingStart,
  trackOnboardingStep,
  trackOnboardingFirstWord,
} from './onboarding';

const growthTracking = {
  trackGrowthEvent,
  trackShare,
  trackAchievement,
  trackStreakMilestone,
  trackGameCompletion,
  trackSignupFunnel,
  getGrowthMetricsSummary,
  generateReferralCode,
  getShareUrlWithTracking,
  getReferralSource,
  trackAnalyticsEvent,
  trackGuestJoin,
  trackGuestGameComplete,
  trackPageView,
  trackGameStart,
  trackGameEnd,
  trackAdventureLevel,
  trackModeSelected,
  trackFeatureFirstUse,
  trackDailyPuzzle,
  trackHintUsed,
  trackLandingCtaClick,
  trackLanguageChanged,
  trackOnboardingStart,
  trackOnboardingStep,
  trackOnboardingFirstWord,
  trackModalInteraction,
  trackDeadTime,
  trackRewardedAdOffered,
  trackRewardedAdWatched,
  trackRewardedAdDeclined,
};

export default growthTracking;
