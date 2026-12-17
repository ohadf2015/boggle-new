import { polarTrialUx } from '@/lib/education/polarTrial';
import { teacherWinbackEligible } from '@/lib/education/teacherWinback';
import type { SubscriptionSource } from '@/lib/education/proGrant';
import type { TeacherProStatus } from '@/hooks/useTeacherPro';

/** Account-state banners, plus the time-sensitive access-trial ending card. Other Pro upsells stay in Home's class-insight slot. */
export type TeacherBillingBanner =
  | 'paymentFailed'
  | 'pendingCheckout'
  | 'trialReminder'
  | 'trialEnding'
  | 'trialExpired'
  | 'reactivate'
  | 'trialing'
  | 'trialExpiring'
  | 'chargeSoon'
  | 'trialCanceled'
  | 'winback';

export type TeacherBannerSelection =
  | { kind: 'pending' }
  | { kind: 'error' }
  | { kind: 'none' }
  | { kind: 'show'; banner: TeacherBillingBanner };

export interface TeacherBannerInput {
  proLoading: boolean;
  /** False when the plan read failed or came back signed out: not the same as "free, nothing to say". */
  proKnown: boolean;
  hasPro: boolean;
  status: TeacherProStatus;
  source: SubscriptionSource;
  trialUsed: boolean;
  pendingCheckout: boolean;
  isAdmin: boolean;
  accessLoading: boolean;
  accessTrialExpired: boolean;
  /** Live free access trial, any days left (not only the last 3). */
  accessTrialLive: boolean;
  trialReminderOpen: boolean;
  trialEndedDismissed: boolean;
  polarTrialExpiring: boolean;
  /** The card trial converts to $9/mo within a day (and was not cancelled): always say so, no dismiss. */
  polarChargeSoon: boolean;
  /** Cancelled, so the trial ends without a charge. */
  cancelAtPeriodEnd: boolean;
  trialExpiringDismissed: boolean;
  /** Latest access request is approved. A teacher role alone is not this. */
  approved: boolean;
  /** Dismissed the never-tried recall. Stays dismissed. */
  winbackDismissed: boolean;
  /** Ran a real class game (2+ players) at any time; null when the read failed. The trial offer waits for it. */
  ranClassGame: boolean | null;
}

const show = (banner: TeacherBillingBanner): TeacherBannerSelection => ({ kind: 'show', banner });

export function selectTeacherBanner(s: TeacherBannerInput): TeacherBannerSelection {
  if (s.proLoading || s.accessLoading) return { kind: 'pending' };
  if (!s.proKnown) return { kind: 'error' };
  if (s.status === 'past_due' && s.source === 'polar') return show('paymentFailed');
  const polar = polarTrialUx({ hasPro: s.hasPro, status: s.status, source: s.source, trialUsed: s.trialUsed });
  if (polar.showLifecycleBanner) {
    if (s.cancelAtPeriodEnd) return show('trialCanceled');
    if (s.polarChargeSoon) return show('chargeSoon');
    if (!s.polarTrialExpiring) return show('trialing');
    return s.trialExpiringDismissed ? { kind: 'none' } : show('trialExpiring');
  }
  if (s.hasPro) return { kind: 'none' };
  if (s.pendingCheckout && !s.isAdmin) return show('pendingCheckout');
  if (polar.showReactivation && !s.trialEndedDismissed) return show('reactivate');
  // The ending card covers the whole access trial, not only the last 3 days.
  if (s.accessTrialLive) return show('trialEnding');
  if (s.trialReminderOpen) return show('trialReminder');
  if (s.accessTrialExpired) return show('trialExpired');
  const polarOnTrial = polar.showLifecycleBanner;
  if (
    !s.pendingCheckout &&
    s.ranClassGame === true &&
    teacherWinbackEligible({
      approved: s.approved,
      hasPro: s.hasPro,
      trialUsed: s.trialUsed,
      activeTrial: s.accessTrialLive || polarOnTrial,
      dismissed: s.winbackDismissed,
    })
  ) {
    return show('winback');
  }
  return { kind: 'none' };
}
