import posthog from '@/lib/analytics/lazyPosthog';

// ── Invite onboarding events ──────────────────────────────────────────
// Funnel for first-time users who land via an MP-room invite link.

interface InviteLandedProps {
  roomCode: string;
  hasHostName: boolean;
  isFirstTimeUser: boolean;
}

export const trackInviteLanded = (props: InviteLandedProps): void => {
  try {
    posthog.capture('invite_landed', props);
  } catch { /* silent — posthog not initialised */ }
};

export const trackInviteTutorialStarted = (props: { roomCode: string }): void => {
  try {
    posthog.capture('invite_tutorial_started', props);
  } catch { /* silent */ }
};

interface InviteTutorialWordFoundProps {
  roomCode: string;
  word: string;
  secondsSinceStart: number;
}

export const trackInviteTutorialWordFound = (props: InviteTutorialWordFoundProps): void => {
  try {
    posthog.capture('invite_tutorial_word_found', props);
  } catch { /* silent */ }
};

interface InviteTutorialSkippedProps {
  roomCode: string;
  step: 'profile' | 'tutorial';
  secondsSinceLanded: number;
}

export const trackInviteTutorialSkipped = (props: InviteTutorialSkippedProps): void => {
  try {
    posthog.capture('invite_tutorial_skipped', props);
  } catch { /* silent */ }
};

interface InviteConsumedProps {
  roomCode: string;
  path: 'tutorial' | 'skip' | 'direct' | 'quick_play';
  totalSeconds: number;
}

export const trackInviteConsumed = (props: InviteConsumedProps): void => {
  try {
    posthog.capture('invite_consumed', props);
  } catch { /* silent */ }
};

// Counterpart to `invite_landed`: the invited room was gone by the time the
// auto-join fired (expired / host left / never existed). Pairs with the
// "room is no longer available" toast so the dead-invite rate is visible on
// the growth dashboards, not just the successful-landing rate.
export const trackInviteRoomDead = (props: { roomCode: string }): void => {
  try {
    posthog.capture('invite_room_dead', props);
  } catch { /* silent — posthog not initialised */ }
};

// Fires when a returning user's client-side redirect to /multiplayer fires.
// Fills the funnel gap between invite_landed and invite_consumed for returning
// users (new users fire invite_consumed via useInviteOnboardingMode instead).
interface InviteRedirectFiredProps {
  roomCode: string;
  variant: string; // exp-invite-arrival-clarity-v1 variant
}

export const trackInviteRedirectFired = (props: InviteRedirectFiredProps): void => {
  try {
    posthog.capture('invite_redirect_fired', props);
  } catch { /* silent */ }
};

interface PracticePendingBannerProps {
  roomCode: string;
  secondsOnPracticeHub: number;
}

export const trackPracticePendingBannerClicked = (props: PracticePendingBannerProps): void => {
  try {
    posthog.capture('practice_pending_banner_clicked', props);
  } catch { /* silent */ }
};
