import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { TEACHER_TRIAL_DAYS } from '@/lib/education/trial';

const DAY_MS = 24 * 60 * 60 * 1000;

export type PolarTrialSource = 'access_trial' | 'standard' | 'access_trial_ended';

export interface PolarTrialPlan {
  /** Days of Polar trial before the first $9 charge. 0 = no trial: charge now. */
  days: number;
  /** `access_trial`: the teacher is already inside an old free access window. */
  source: PolarTrialSource;
}

/**
 * One trial, one card ask.
 *
 * Teachers approved before Nov 2026 got 14 free days of access with no card. A fresh Polar
 * trial on top would read as a second, unrelated trial. While such a window is open, the
 * Polar trial instead lasts the days left in it, so the first charge lands on the date the copy names (keepAfterTrialCopy).
 *
 * Whole days, rounded up (Polar takes a day count, min 1): a teacher with 3.2 days
 * left gets 4, never less than they were promised. Capped at the length of that window (TEACHER_TRIAL_DAYS) so
 * a mis-stamped expiry can never hand out more than that.
 *
 * Never had an access window (or the lookup failed: null) gets the normal card
 * trial. A window that already ran out means they had their free trial: no second
 * one, the checkout is a straight $9/mo subscription (days 0).
 */
export function polarTrialPlan(accessTrialExpiresAt: string | null | undefined, nowMs: number): PolarTrialPlan {
  const end = accessTrialExpiresAt ? Date.parse(accessTrialExpiresAt) : Number.NaN;
  if (!Number.isFinite(end)) return { days: TEACHER_PRO_TRIAL_DAYS, source: 'standard' };
  if (end <= nowMs) return { days: 0, source: 'access_trial_ended' };
  const days = Math.min(TEACHER_TRIAL_DAYS, Math.max(1, Math.ceil((end - nowMs) / DAY_MS)));
  return { days, source: 'access_trial' };
}

/**
 * The card ask (trial or paid Polar checkout) is only worth showing when the
 * free access window is about to close. Measured: the only two teachers who
 * ever reached the trial checkout (2026-10-24/26, minutes after approval) both
 * bounced at the card wall within minutes and never came back — 0% conversion
 * at zero demonstrated value. The window's last days are when "keep Pro after
 * {date}" is a real decision, and the reminder emails already aim there.
 */
export const TRIAL_CARD_ASK_LAST_DAYS = 3;

export type TrialCardAskTiming =
  /** No access window on record (or the lookup failed): keep the current ask. */
  | 'no_access_window'
  /** Free window is live with more than TRIAL_CARD_ASK_LAST_DAYS left: hide the card ask. */
  | 'too_early'
  /** Free window is live and almost over: the keep-Pro ask is due. */
  | 'ending_soon'
  /** Free window already ran out. */
  | 'access_ended';

export function trialCardAskTiming(
  accessTrialExpiresAt: string | null | undefined,
  nowMs: number = Date.now(),
): TrialCardAskTiming {
  const end = accessTrialExpiresAt ? Date.parse(accessTrialExpiresAt) : Number.NaN;
  if (!Number.isFinite(end)) return 'no_access_window';
  if (end <= nowMs) return 'access_ended';
  const daysLeft = (end - nowMs) / DAY_MS;
  return daysLeft <= TRIAL_CARD_ASK_LAST_DAYS ? 'ending_soon' : 'too_early';
}

/** True when a checkout CTA (trial or paid) should be offered at all. */
export function showProCardAsk(timing: TrialCardAskTiming): boolean {
  return timing !== 'too_early';
}

/**
 * A teacher who already ran a real class game (2+ players) has seen the value, so the
 * keep-Pro ask opens for them before the window's last days. Billing still starts the
 * day the free window ends: the checkout's Polar trial is the days left (polarTrialPlan).
 * Measured 2026-12-20: 10 teachers ran a class game inside the window, 0 of 122 after it
 * ended, so an ask held for the last 3 days missed nearly every teacher who played.
 */
export function cardAskAfterClassGame(timing: TrialCardAskTiming, ranClassGame: boolean | null | undefined): TrialCardAskTiming {
  return timing === 'too_early' && ranClassGame === true ? 'ending_soon' : timing;
}
