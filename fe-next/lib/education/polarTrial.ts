/**
 * Polar Teacher Pro trial — not the access trial in `trial.ts`.
 *
 * Access (`TEACHER_TRIAL_DAYS`, `trial_expires_at`) is "you may use the teacher
 * product". This module is "you are on the paid Pro plan for TEACHER_PRO_TRIAL_DAYS before
 * the $9 charge". The two clocks must not share a banner.
 *
 * `trial_expires` on GET /api/subscription/status is the live Polar trial end
 * (`status === 'trialing'` + `current_period_end`). There is no trial column.
 * "Already used a trial" is a separate flag from subscription events, so a
 * second checkout cannot start another free trial.
 */

import { pluralKey } from '@/lib/i18n/pluralKey';
import { DAY_FORMS, HOUR_FORMS } from '@/lib/education/trial';

export interface PolarTrialRow {
  tier: string;
  status: string;
  source?: string | null;
  current_period_end: string | null;
}

/** ISO end while a non-grant row is Polar-trialing, otherwise null. */
export function polarTrialExpires(row: PolarTrialRow | null | undefined): string | null {
  if (!row) return null;
  if ((row.source || 'polar') === 'admin_grant') return null;
  if (row.tier !== 'pro' || row.status !== 'trialing') return null;
  return row.current_period_end;
}

export interface PolarTrialSignals {
  hasPro: boolean;
  status: string;
  source?: string | null;
  /** Started a Polar trial, whether it is still running or already finished. */
  trialUsed: boolean;
}

export interface PolarTrialUx {
  /** Subtle days-left badge. Not TrialUrgencyBanner. */
  showBadge: boolean;
  /** Days-remaining dashboard banner with a paid Polar checkout CTA. */
  showLifecycleBanner: boolean;
  /** Pay $9/mo. Not another free trial, and not stacked on the access banner. */
  showReactivation: boolean;
  /** Upgrade page may post `{ trial: true }`. */
  offerTrial: boolean;
}

/**
 * One answer for the three surfaces (badge, reactivation, upgrade CTA).
 * A live trial is Pro, so it never also asks them to pay or to start again.
 */
export function polarTrialUx({ hasPro, status, source, trialUsed }: PolarTrialSignals): PolarTrialUx {
  const onTrial = hasPro && status === 'trialing' && source !== 'admin_grant';
  const used = trialUsed || onTrial;
  return {
    showBadge: onTrial,
    showLifecycleBanner: onTrial,
    showReactivation: !hasPro && used,
    offerTrial: !hasPro && !used,
  };
}

/** Whole days remaining, rounded up. 0 once the instant has passed. Null if unknown. */
export function polarTrialDaysLeft(iso: string | null | undefined, nowMs: number): number | null {
  if (!iso) return null;
  const end = Date.parse(iso);
  if (!Number.isFinite(end)) return null;
  const ms = end - nowMs;
  if (ms <= 0) return 0;
  return Math.ceil(ms / 86_400_000);
}

/**
 * Countdown tile for the HQ lifecycle banner: the same day/hour phrasing as
 * the access-trial badge (`trialCountdownUnit`), so a trial with one day left
 * counts hours. Null when the expiry is unknown.
 */
export function polarTrialCountdown(
  iso: string | null | undefined,
  nowMs: number,
  locale = 'en',
): { key: string; count: number } | null {
  const days = polarTrialDaysLeft(iso, nowMs);
  if (days === null) return null;
  if (days > 1) return { key: pluralKey(DAY_FORMS, days, locale), count: days };
  const ms = iso ? Date.parse(iso) - nowMs : 0;
  const hours = Math.max(0, Math.ceil(ms / 3_600_000));
  return { key: pluralKey(HOUR_FORMS, hours, locale), count: hours };
}

/**
 * HQ expiring banner (named after day 10 of the old 14-day trial): the last 2 days
 * of the 7-day Polar trial, down through 0 (ends today). Distinct from the
 * chip (`polarTrialChipUpgrade`, last 3 days) and from the day-before notice.
 */
export const POLAR_TRIAL_HQ_DAY10_DAYS_LEFT = 2;

export function isPolarTrialDay10Expiring(daysLeft: number | null): boolean {
  return daysLeft !== null && daysLeft <= POLAR_TRIAL_HQ_DAY10_DAYS_LEFT;
}

export type PolarCheckoutWelcomeKind = 'paid' | 'trial' | 'none';

/**
 * Return-from-Polar HQ overlay. A live trial is still `hasPro`, so treating
 * `?checkout=success` as paid would greet a trialing teacher with "your
 * subscription is active".
 */
export function polarCheckoutWelcomeKind({
  checkoutSuccess,
  hasPro,
  source,
  status,
}: {
  checkoutSuccess: boolean;
  hasPro: boolean;
  source?: string | null;
  status: string;
}): PolarCheckoutWelcomeKind {
  if (!checkoutSuccess || !hasPro) return 'none';
  if ((source || 'polar') === 'admin_grant') return 'none';
  if (status === 'trialing') return 'trial';
  return 'paid';
}

export interface PolarTrialLapseRow {
  status: string;
  trial?: boolean;
  trial_end?: string | null;
  current_period_end?: string | null;
}

/**
 * Polar Teacher Pro trial ended without converting to paid.
 * A later paid cancel keeps current_period_end past trial_end — not a lapse.
 */
export function isPolarTrialLapse(row: PolarTrialLapseRow | null | undefined): boolean {
  if (!row) return false;
  const status = String(row.status ?? '');
  const usedTrial = row.trial === true || Boolean(row.trial_end) || status === 'trialing';
  if (!usedTrial) return false;
  if (status === 'active' || status === 'past_due') return false;
  if (status === 'trialing') return true;
  if (row.trial_end && row.current_period_end && row.current_period_end !== row.trial_end) {
    return false;
  }
  return status === 'canceled' || status === 'unpaid' || status === 'incomplete_expired' || status === 'paused';
}

export type PolarTrialCancelClass = 'scheduled' | 'lapsed' | 'paid' | 'not_trial';

export interface PolarTrialCancelInput {
  status?: string | null;
  trial?: boolean;
  trial_end?: string | null;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean | null;
}

function instantMs(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const n = Date.parse(iso);
  return Number.isFinite(n) ? n : null;
}

/**
 * What a `subscription.canceled` means for a Teacher Pro trial.
 * A cancel while access is still on (status still trialing, or
 * cancel_at_period_end with the trial end in the future) is scheduled —
 * Pro stays until trial_end. It is not an expiry. Expiry is only a cancel
 * after the trial end with no paid period after it.
 */
export function classifyPolarTrialCancel(
  row: PolarTrialCancelInput | null | undefined,
  nowMs: number,
): PolarTrialCancelClass {
  if (!row) return 'not_trial';
  const status = String(row.status ?? '');
  const trialEnd = instantMs(row.trial_end);
  const periodEnd = instantMs(row.current_period_end);
  const usedTrial = row.trial === true || trialEnd !== null || status === 'trialing';
  if (!usedTrial) return 'not_trial';
  if (trialEnd !== null && periodEnd !== null && periodEnd > trialEnd) return 'paid';
  if (status === 'trialing') return 'scheduled';
  const end = trialEnd ?? periodEnd;
  const stillOpen = end !== null && end > nowMs;
  if (row.cancel_at_period_end === true && (stillOpen || end === null)) return 'scheduled';
  return 'lapsed';
}

/**
 * When a trial ended that no paid period followed: its last day, or earlier when it was
 * stopped on the spot. Null for a plan that was paid and for one that had no trial.
 */
export function polarTrialEndedAt(sub: {
  trial_end?: string | null;
  current_period_end?: string | null;
  ended_at?: string | null;
}): string | null {
  const trialEnd = instantMs(sub.trial_end);
  if (trialEnd === null || (instantMs(sub.current_period_end) ?? trialEnd) > trialEnd) return null;
  return new Date(Math.min(trialEnd, instantMs(sub.ended_at) ?? trialEnd)).toISOString();
}

type TrialTitleT = (key: string, params?: Record<string, string | number>) => string;

export function polarTrialDaysTitle(t: TrialTitleT, daysLeft: number | null): string {
  if (daysLeft === null) return t('teacher.plan.trialActive');
  if (daysLeft <= 0) return t('teacher.subscription.trialLifecycleTitleToday');
  if (daysLeft === 1) return t('teacher.subscription.trialLifecycleTitleOne');
  return t('teacher.subscription.trialLifecycleTitle', { count: String(daysLeft) });
}
