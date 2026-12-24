/**
 * The note to a teacher who cancelled their card trial: Pro stays on until the trial ends
 * and nothing is charged. Sent once, by the reminder cron (/api/cron/teacher-polar-trial-day10).
 *
 * A teacher who has not cancelled gets one email about the end of the trial, the day before
 * the charge (polarTrialDayBefore.ts). The old "4 days left" email belonged to a 14-day
 * trial: in 7 days it would land on day 3. The bucket and event keep their old names, because
 * they are the ledger of who was already written to.
 */

import { polarTrialDaysLeft } from './polarTrial';

export const POLAR_TRIAL_DAY10_BUCKET = 'day-10';

export const POLAR_TRIAL_CANCELED_NOTE_DAYS_LEFT = 4;

export interface PolarTrialCanceledNoteSignals {
  tier: string;
  status: string;
  source?: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd?: boolean | null;
  alreadySent: readonly string[] | null | undefined;
  nowMs: number;
}

export function pickPolarTrialCanceledNote(args: PolarTrialCanceledNoteSignals): typeof POLAR_TRIAL_DAY10_BUCKET | null {
  if (args.cancelAtPeriodEnd !== true) return null;
  if (args.tier !== 'pro' || args.status !== 'trialing') return null;
  if ((args.source || 'polar') === 'admin_grant') return null;
  if ((args.alreadySent ?? []).includes(POLAR_TRIAL_DAY10_BUCKET)) return null;
  const daysLeft = polarTrialDaysLeft(args.currentPeriodEnd, args.nowMs);
  if (daysLeft === null || daysLeft < 1 || daysLeft > POLAR_TRIAL_CANCELED_NOTE_DAYS_LEFT) return null;
  return POLAR_TRIAL_DAY10_BUCKET;
}
