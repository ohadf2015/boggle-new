import { describe, it, expect } from 'vitest';
import {
  POLAR_TRIAL_DAY_BEFORE_BUCKET,
  isPolarTrialChargeSoon,
  noticeCoversCharge,
  pickPolarTrialDayBefore,
  polarTrialManageUrl,
} from '../polarTrialDayBefore';

const END = '2026-10-15T09:00:00.000Z';
const HOUR = 60 * 60 * 1000;
const at = (hoursBefore: number) => Date.parse(END) - hoursBefore * HOUR;

const live = {
  tier: 'pro',
  status: 'trialing',
  source: 'polar' as string | null,
  currentPeriodEnd: END,
  cancelAtPeriodEnd: false,
  alreadySent: [] as string[],
  nowMs: at(20),
};

describe('isPolarTrialChargeSoon', () => {
  it('is true inside the last 24 hours of a live trial', () => {
    expect(isPolarTrialChargeSoon({ ...live, nowMs: at(24) })).toBe(true);
    expect(isPolarTrialChargeSoon({ ...live, nowMs: at(12) })).toBe(true);
    expect(isPolarTrialChargeSoon({ ...live, nowMs: at(0.5) })).toBe(true);
  });

  it('is false earlier than 24 hours out, and once the trial ended', () => {
    expect(isPolarTrialChargeSoon({ ...live, nowMs: at(25) })).toBe(false);
    expect(isPolarTrialChargeSoon({ ...live, nowMs: at(0) })).toBe(false);
    expect(isPolarTrialChargeSoon({ ...live, nowMs: at(-2) })).toBe(false);
  });

  it('is false when they already cancelled: no charge is coming', () => {
    expect(isPolarTrialChargeSoon({ ...live, cancelAtPeriodEnd: true })).toBe(false);
  });

  it('is false for paid, gifted, or unknown-end rows', () => {
    expect(isPolarTrialChargeSoon({ ...live, status: 'active' })).toBe(false);
    expect(isPolarTrialChargeSoon({ ...live, source: 'admin_grant' })).toBe(false);
    expect(isPolarTrialChargeSoon({ ...live, tier: 'free' })).toBe(false);
    expect(isPolarTrialChargeSoon({ ...live, currentPeriodEnd: null })).toBe(false);
    expect(isPolarTrialChargeSoon({ ...live, currentPeriodEnd: 'nope' })).toBe(false);
  });
});

describe('pickPolarTrialDayBefore', () => {
  it('sends once inside the window', () => {
    expect(pickPolarTrialDayBefore(live)).toBe(POLAR_TRIAL_DAY_BEFORE_BUCKET);
    expect(pickPolarTrialDayBefore({ ...live, alreadySent: [POLAR_TRIAL_DAY_BEFORE_BUCKET] })).toBeNull();
  });

  it('an hourly run sends it 23 to 24 hours before the charge, whatever the minute', () => {
    for (let minute = 0; minute < 60; minute += 5) {
      const runs = Array.from({ length: 60 }, (_, h) => 59 - h + minute / 60);
      const first = runs.find((h) => isPolarTrialChargeSoon({ ...live, nowMs: at(h) }));
      expect(first).toBeGreaterThan(23 - 1e-9);
      expect(first).toBeLessThanOrEqual(24);
    }
  });

  it('links to the trial page, where cancelling is one tap, in their language', () => {
    expect(polarTrialManageUrl('he')).toBe(
      'https://www.lexiclash.live/he/teacher/trial?utm_source=email&utm_campaign=polar_trial_day_before',
    );
  });
});

describe('noticeCoversCharge', () => {
  it('counts a notice about this charge date, however the date is written', () => {
    expect(noticeCoversCharge({ charge_at: '2026-10-15T09:00:00+00:00' }, END)).toBe(true);
    expect(noticeCoversCharge({}, END)).toBe(true);
    expect(noticeCoversCharge(null, END)).toBe(true);
  });

  it('does not count one about an earlier date: a moved charge is owed a new notice', () => {
    expect(noticeCoversCharge({ charge_at: '2026-09-15T09:00:00.000Z' }, END)).toBe(false);
  });
});
