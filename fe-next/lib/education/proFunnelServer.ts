/**
 * Teacher Pro funnel — the server-side steps (checkout created, subscription
 * active). Pure builders + one emitter.
 *
 * Emitted ONLY through `captureEduServerEvents`, which stamps `$host`:
 * posthog-node sets none, and every LexiClash dashboard filters on it, so a
 * bare `getPostHogServer().capture()` would make both steps invisible. See the
 * header of backend/utils/educationTelemetry.ts. Client steps live in
 * `proFunnelTelemetry.ts`.
 */

import {
  captureEduServerEvents,
  type EduServerEvent,
} from '@/backend/utils/educationTelemetry';
import type { PolarTrialExpiryBucket } from '@/lib/education/polarTrialExpiryJourney';

const BASE = { product: 'teacher_pro', provider: 'polar' } as const;

export function buildProCheckoutStartedEvent(userId: string, tags: Record<string, unknown> = {}): EduServerEvent {
  return { distinctId: userId, event: 'edu_pro_checkout_started', properties: { ...tags, ...BASE, teacher_id: userId } };
}

/**
 * Fired on both checkout failure paths — `reason` is what tells a 503
 * (Polar env vars missing) apart from a 500 (Polar API itself rejected the
 * call), which is otherwise indistinguishable from a teacher who just closed
 * the tab.
 */
export function buildProCheckoutFailedEvent(userId: string, reason: string): EduServerEvent {
  return { distinctId: userId, event: 'edu_pro_checkout_failed', properties: { ...BASE, reason } };
}

export function buildProCheckoutSucceededEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'edu_pro_checkout_succeeded',
    // Polar redelivers webhooks; the id lets a query count conversions distinct.
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/**
 * Fires when the TRIAL checkout URL is created, not when Polar opens the trial
 * (that is `trial_started` / `teacher_trial_started` from the webhook). The
 * name stays for existing dashboards; `stage: 'checkout_url_created'` says so.
 */
export function buildProTrialStartedEvent(userId: string, tags: Record<string, unknown> = {}): EduServerEvent {
  return { distinctId: userId, event: 'edu_pro_trial_started', properties: { ...tags, ...BASE } };
}

/** Conversion funnel step 2 — Polar checkout session created (paid or trial). */
export function buildCheckoutStartedEvent(userId: string, tags: Record<string, unknown> = {}): EduServerEvent {
  // teacher_id mirrors distinctId as a PROPERTY so a Gate-B query can join
  // started↔complete on a shared key, not on PostHog person identity.
  return { distinctId: userId, event: 'checkout_started', properties: { ...tags, ...BASE, teacher_id: userId } };
}

/** Alias: trial checkout URL creation is the same `checkout_started` step. */
export const buildTrialCheckoutStartedEvent = buildCheckoutStartedEvent;

/**
 * Server-side probe right after Polar checkout URL creation: the hosted
 * checkout URL answered 2xx (`checkout_url_reachable`) with its HTTP status.
 */
export function buildCheckoutUrlReachableEvent(
  userId: string,
  httpStatus: number,
  tags: Record<string, unknown> = {},
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'checkout_url_reachable',
    properties: {
      ...tags,
      ...BASE,
      teacher_id: userId,
      http_status: httpStatus,
      status: httpStatus,
    },
  };
}

/**
 * Server-side probe right after Polar checkout URL creation: the hosted
 * checkout URL returned non-2xx or timed out/failed (`http_status: 0`).
 */
export function buildCheckoutUrlErrorEvent(
  userId: string,
  httpStatus: number,
  tags: Record<string, unknown> = {},
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'checkout_url_error',
    properties: {
      ...tags,
      ...BASE,
      teacher_id: userId,
      http_status: httpStatus,
      status: httpStatus,
    },
  };
}

/**
 * Unconditional server-side return step: the teacher landed back from Polar
 * with `?checkout=success`, recorded before/regardless of webhook grant.
 */
export function buildCheckoutReturnLandedEvent(
  userId: string,
  tags: Record<string, unknown> = {},
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'checkout_return_landed',
    properties: {
      ...tags,
      ...BASE,
      teacher_id: userId,
    },
  };
}

/** Server twin of `edu_pro_checkout_return_landed` (not gated behind grant success). */
export function buildEduProCheckoutReturnLandedEvent(
  userId: string,
  tags: Record<string, unknown> = {},
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'edu_pro_checkout_return_landed',
    properties: {
      ...tags,
      ...BASE,
      teacher_id: userId,
    },
  };
}

export function buildProTrialSucceededEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'edu_pro_trial_succeeded',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/** Measurable trial funnel step 4 — Polar actually opened the card trial. */
export function buildTrialActivatedEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'trial_activated',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/** Conversion funnel step 1 — Polar opened the Teacher Pro card trial. */
export function buildTrialStartEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'trial_start',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/** Canonical HQ funnel name — Polar granted the Teacher Pro card trial. */
export function buildTeacherTrialStartedEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_trial_started',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/**
 * Teacher-onboarding funnel name (`teacher_onboarding_viewed → … →
 * trial_started`). Emitted ONLY here, from the webhook: the /teacher/upgrade
 * page redirects to Polar and never observes the outcome, so a client-side
 * capture at click time would count intent as a trial. plan/locale match the
 * funnel module's property convention.
 */
export function buildTrialStartedEvent(
  userId: string,
  subscriptionId: string,
  locale?: string | null
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'trial_started',
    properties: {
      ...BASE,
      plan: 'trial',
      subscription_id: subscriptionId,
      ...(locale ? { locale } : {}),
    },
  };
}

/**
 * Teacher-onboarding funnel conversion step — Polar `subscription.active` and
 * NOT trialing. Same server-only rule as `trial_started`: the upgrade page
 * cannot see the money land.
 */
export function buildTeacherProUpgradedEvent(
  userId: string,
  subscriptionId: string,
  locale?: string | null
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_pro_upgraded',
    properties: {
      ...BASE,
      plan: 'pro',
      subscription_id: subscriptionId,
      ...(locale ? { locale } : {}),
    },
  };
}

/**
 * Conversion funnel step 3 — Polar `subscription.active` and not trialing.
 * Must NOT fire at checkout-URL creation: that is only `checkout_started`.
 * `subscription_id` lets a query match completions to webhook paid count.
 */
export function buildCheckoutCompleteEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'checkout_complete',
    // teacher_id mirrors the property checkout_started carries, so the join is property-to-property.
    properties: { ...BASE, subscription_id: subscriptionId, teacher_id: userId },
  };
}

/** Conversion funnel step 4 — Polar `subscription.active` and not trialing. */
export function buildPaidEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'paid',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/** Trial → paid. Only when Polar's row was a trial (metadata/trial_end). */
export function buildTeacherTrialConvertedEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_trial_converted',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/** The teacher cancelled from LexiClash in one tap; Polar's own webhook event follows. */
export function buildProCancelRequestedEvent(userId: string, status: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_pro_cancel_requested',
    properties: { ...BASE, status, teacher_id: userId },
  };
}

/** The teacher undid a cancel from LexiClash (Keep Pro), before the plan ended. */
export function buildProResumedEvent(userId: string, status: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_pro_resumed',
    properties: { ...BASE, status, teacher_id: userId },
  };
}

/**
 * A pre-cancel retention offer was taken from the manage/cancel interstitial.
 * Server-side twin of the client's `trial_cancel_offer_accepted`, fired by the
 * API route that actually applies (or, for `discount`, records) the offer, so
 * the outcome survives a closed tab. `applied` is 'pause' when the Polar trial
 * end moved, 'recorded' when the provider has no live call for it yet.
 */
export function buildTeacherProRetentionOfferEvent(
  userId: string,
  args: { offer: 'pause' | 'discount'; status: string; applied: 'pause' | 'recorded' },
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_pro_retention_offer_applied',
    properties: { ...BASE, teacher_id: userId, offer: args.offer, status: args.status, applied: args.applied },
  };
}

/**
 * The one-tap reason a teacher picked after cancelling their Pro trial
 * (cancel_at_period_end). Server-side twin of the chip tap, fired only when
 * the subscriptions row actually took the reason (the IS NULL write), so it
 * is once per subscription. `distinctId` is the same user_id the funnel
 * report joins on — writer key = reader key.
 */
export function buildTrialCancelReasonSelectedEvent(
  userId: string,
  args: { reason: string; subscriptionId: string | null },
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'trial_cancel_reason_selected',
    properties: { ...BASE, teacher_id: userId, reason: args.reason, reason_source: 'chip', subscription_id: args.subscriptionId },
  };
}

/** Polar Teacher Pro trial lapsed without converting. */
export function buildTrialExpiredEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'trial_expired',
    properties: { ...BASE, subscription_id: subscriptionId },
  };
}

/** Teacher canceled during a trial. Pro stays until ends_at. Not an expiry. */
export function buildTrialCanceledEvent(
  userId: string,
  subscriptionId: string,
  extras: { days_left: number | null; ends_at?: string | null; cancel_reason?: string | null },
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'trial_canceled',
    properties: {
      ...BASE,
      subscription_id: subscriptionId,
      ...(extras.days_left !== null ? { days_left: extras.days_left } : {}),
      ...(extras.ends_at ? { ends_at: extras.ends_at } : {}),
      ...(extras.cancel_reason ? { cancel_reason: extras.cancel_reason } : {}),
    },
  };
}

/**
 * Dunning step 1 — Polar flagged a Teacher Pro renewal past due. The row flip
 * alone churns in silence; this is the analytics twin of the banner + dunning
 * email that fire on the same webhook. Server-only: the webhook is the truth
 * about money, a client step would count teachers who merely saw the banner.
 */
export function buildSubscriptionPastDueEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'subscription_past_due',
    properties: { ...BASE, subscription_id: subscriptionId, teacher_id: userId },
  };
}

/**
 * Dunning success — a past_due Teacher Pro subscription flipped back to active
 * (card fixed in the Polar portal, retry charge landed). Fires only on the
 * past_due → active transition, so a redelivery reads an already-active row
 * and stays silent: one recovery, one event.
 */
export function buildPaymentRecoveredEvent(userId: string, subscriptionId: string): EduServerEvent {
  return {
    distinctId: userId,
    event: 'payment_recovered',
    properties: { ...BASE, subscription_id: subscriptionId, teacher_id: userId },
  };
}

/** Grace-day dunning email actually left the queue. `day` is 1 or 5. */
export function buildDunningEmailSentEvent(
  userId: string,
  day: number,
  subscriptionId?: string,
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'dunning_email_sent',
    properties: {
      ...BASE,
      day,
      ...(subscriptionId ? { subscription_id: subscriptionId } : {}),
      teacher_id: userId,
    },
  };
}

/** Teacher opened the one-click card update. Server twin of the banner tap. */
export function buildRecoveryCtaClickedEvent(
  userId: string,
  args: { surface: string; day?: number },
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'recovery_cta_clicked',
    properties: {
      ...BASE,
      surface: args.surface,
      ...(args.day == null ? {} : { day: args.day }),
      teacher_id: userId,
    },
  };
}

/** Day-10 Polar trial expiry email actually sent. */
export function buildPolarTrialDay10SentEvent(
  userId: string,
  daysLeft: number,
  email: 'day10' | 'canceled-ending' = 'day10',
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_polar_trial_day10_sent',
    properties: { ...BASE, days_left: daysLeft, email },
  };
}

/** Polar trial expiry / win-back email actually sent. */
export function buildPolarTrialExpirySentEvent(userId: string, bucket: PolarTrialExpiryBucket): EduServerEvent {
  return {
    distinctId: userId,
    event: 'teacher_polar_trial_expiry_sent',
    properties: { ...BASE, bucket },
  };
}

/** Measurable gate step: teacher access request row durably created. */
export function buildEduAccessRequestCreatedEvent(
  userId: string,
  properties: Record<string, unknown> = {}
): EduServerEvent {
  return {
    distinctId: userId,
    event: 'edu_access_request_created',
    properties: { product: 'teacher_pro', ...properties },
  };
}

export const buildAccessRequestCreatedEvent = buildEduAccessRequestCreatedEvent;

/** Surface a Teacher Pro upgrade CTA at demonstrated-value moments. */
export function buildTeacherProUpgradeShownEvent(
  teacherId: string,
  properties: Record<string, unknown> = {},
): EduServerEvent {
  return {
    distinctId: teacherId,
    event: 'teacher_pro_upgrade_shown',
    properties: {
      ...BASE,
      teacher_id: teacherId,
      ...properties,
    },
  };
}

export function buildTeacherProUpgradeClickedEvent(
  teacherId: string,
  properties: Record<string, unknown> = {},
): EduServerEvent {
  return {
    distinctId: teacherId,
    event: 'teacher_pro_upgrade_clicked',
    properties: {
      ...BASE,
      teacher_id: teacherId,
      ...properties,
    },
  };
}

export function emitTeacherProUpgradeShown(args: {
  teacherId?: string | null;
  placement: string;
  reason?: string;
  count?: number;
  limit?: number | null;
  locale?: string | null;
  isTestAccount?: boolean;
}): void {
  const distinctId = args.teacherId || 'anonymous-teacher';
  captureProFunnelServerEvent(
    buildTeacherProUpgradeShownEvent(distinctId, {
      placement: args.placement,
      source: args.placement,
      reason: args.reason,
      count: args.count,
      limit: args.limit,
      locale: args.locale,
      is_test_account: args.isTestAccount ?? false,
    }),
  );
}

export function emitTeacherProUpgradeClicked(args: {
  teacherId?: string | null;
  placement: string;
  reason?: string;
  count?: number;
  limit?: number | null;
  locale?: string | null;
  isTestAccount?: boolean;
}): void {
  const distinctId = args.teacherId || 'anonymous-teacher';
  captureProFunnelServerEvent(
    buildTeacherProUpgradeClickedEvent(distinctId, {
      placement: args.placement,
      source: args.placement,
      reason: args.reason,
      count: args.count,
      limit: args.limit,
      locale: args.locale,
      is_test_account: args.isTestAccount ?? false,
    }),
  );
}

/** Never throws: a dead analytics endpoint must never fail a checkout or a webhook. */
export function captureProFunnelServerEvent(event: EduServerEvent): void {
  try {
    captureEduServerEvents([event]);
  } catch {
    /* captureEduServerEvents already swallows transport errors; this guards the import edge */
  }
}
