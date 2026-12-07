/**
 * Consent-free beacons for the at-cap wall and the billing banners.
 * School Chromebooks often opt out of the client SDK; these posts hit our
 * own route, which re-emits with $host. Never throws.
 */
import { TEACHER_UPGRADE_EVENT_PATH } from '@/lib/education/teacherProUpgradeBeacon';

export type BillingBanner = 'pending_checkout' | 'winback' | 'trial';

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
  locale?: string | null;
}): void {
  send({
    event: args.action === 'shown' ? 'billing_banner_shown' : 'billing_banner_clicked',
    banner: args.banner,
    placement: `dashboard_${args.banner}`,
    locale: args.locale,
  });
}
