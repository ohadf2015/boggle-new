import { describe, it, expect } from 'vitest';
import { POLAR_TRIAL_DAY10_BUCKET, pickPolarTrialCanceledNote } from '../polarTrialDay10';

const END = '2027-01-08T00:00:00.000Z';
const cancelled = {
  tier: 'pro',
  status: 'trialing',
  source: 'polar' as string | null,
  currentPeriodEnd: END,
  cancelAtPeriodEnd: true as boolean | null,
  alreadySent: [] as string[],
  nowMs: Date.parse('2027-01-05T00:00:00.000Z'),
};

describe('pickPolarTrialCanceledNote', () => {
  it('writes once to a teacher who cancelled, from 4 days before the end', () => {
    expect(pickPolarTrialCanceledNote(cancelled)).toBe(POLAR_TRIAL_DAY10_BUCKET);
    expect(pickPolarTrialCanceledNote({ ...cancelled, nowMs: Date.parse('2027-01-07T20:00:00.000Z') })).toBe(POLAR_TRIAL_DAY10_BUCKET);
    expect(pickPolarTrialCanceledNote({ ...cancelled, alreadySent: [POLAR_TRIAL_DAY10_BUCKET] })).toBeNull();
  });

  it('never writes to a teacher who did not cancel: their one email comes the day before the charge', () => {
    expect(pickPolarTrialCanceledNote({ ...cancelled, cancelAtPeriodEnd: false })).toBeNull();
    expect(pickPolarTrialCanceledNote({ ...cancelled, cancelAtPeriodEnd: null })).toBeNull();
  });

  it('is quiet too early, after the end, and for paid, gifted or unknown rows', () => {
    expect(pickPolarTrialCanceledNote({ ...cancelled, nowMs: Date.parse('2027-01-02T00:00:00.000Z') })).toBeNull();
    expect(pickPolarTrialCanceledNote({ ...cancelled, nowMs: Date.parse('2027-01-08T00:00:01.000Z') })).toBeNull();
    expect(pickPolarTrialCanceledNote({ ...cancelled, status: 'active' })).toBeNull();
    expect(pickPolarTrialCanceledNote({ ...cancelled, source: 'admin_grant' })).toBeNull();
    expect(pickPolarTrialCanceledNote({ ...cancelled, currentPeriodEnd: null })).toBeNull();
  });
});
