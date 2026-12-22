/**
 * Consent-free beacons for the at-cap wall and the billing banners.
 * School Chromebooks often opt out of the client SDK; these posts hit our
 * own route, which re-emits with $host. Never throws.
 */
import { TEACHER_UPGRADE_EVENT_PATH } from '@/lib/education/teacherProUpgradeBeacon';

/**
 * Dashboard billing banners. pending_checkout, winback and trial are the names
 * first shipped; the rest are the selectTeacherBanner states.
 */
export const BILLING_BANNERS = [
  'pending_checkout',
  'winback',
  'trial',
  'reactivate',
  'trialExpired',
  'trialEnding',
  'trialReminder',
  'trialing',
  'trialExpiring',
  'chargeSoon',
  'trialCanceled',
  'paymentFailed',
] as const;

export type BillingBanner = (typeof BILLING_BANNERS)[number];

export function isBillingBanner(value: unknown): value is BillingBanner {
  return typeof value === 'string' && (BILLING_BANNERS as readonly string[]).includes(value);
}

function send(body: Record<string, unknown>): void {
  try {
    const payload = JSON.stringify(body);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon(TEACHER_UPGRADE_EVENT_PATH, blob)) return;
    }
    if (typeof fetch === 'function') {
      void fetch(TEACHER_UPGRADE_EVENT_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
        credentials: 'same-origin',
      }).catch(() => {});
    }
  } catch {
    /* analytics must never fail the till */
  }
}

export function beaconClassLimitModal(args: {
  action: 'shown' | 'clicked';
  reason: 'class_limit' | 'student_limit';
  trialEligible: boolean;
  trialSent: boolean;
  count?: number;
  limit?: number | null;
  locale?: string | null;
}): void {
  send({
    event: args.action === 'shown' ? 'class_limit_modal_shown' : 'class_limit_modal_clicked',
    placement: `${args.reason}_modal`,
    reason: args.reason,
    trial_eligible: args.trialEligible,
    trial_sent: args.trialSent,
    count: args.count,
    limit: args.limit,
    locale: args.locale,
  });
}

export function beaconBillingBanner(args: {
  banner: BillingBanner;
  action: 'shown' | 'clicked';
  /** The teacher can still start the Polar trial. */
  trialEligible: boolean;
  /** This banner's main button asks checkout for the trial. */
  trialSent: boolean;
  locale?: string | null;
}): void {
  send({
    event: args.action === 'shown' ? 'billing_banner_shown' : 'billing_banner_clicked',
    banner: args.banner,
    placement: `dashboard_${args.banner}`,
    trial_eligible: args.trialEligible,
    trial_sent: args.trialSent,
    locale: args.locale,
  });
}

/** Consent-free twin of the class-link nudge client events. Never sends the join code. */
export function beaconClassLinkNudge(args: {
  action: 'shown' | 'clicked';
  classroomId: string;
  source: string;
}): void {
  send({
    event: args.action === 'shown' ? 'class_link_nudge_shown' : 'class_link_send_clicked',
    placement: `class_link_${args.source}`,
    classroom_id: args.classroomId,
    source: args.source,
  });
}
