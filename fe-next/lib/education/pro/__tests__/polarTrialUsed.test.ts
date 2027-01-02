import { describe, expect, it } from 'vitest';
import { showsTrialBegan } from '../polarTrialUsed';

const row = (event_type: string, payload: unknown = {}) => ({ event_type, payload });

describe('showsTrialBegan', () => {
  it('reads the stored Polar trial marker and does not invent one', () => {
    expect(showsTrialBegan(row('subscription.created', { trial: true }))).toBe(true);
    expect(showsTrialBegan(row('subscription.created', { trial: false }))).toBe(false);
    expect(showsTrialBegan(row('subscription.created', {}))).toBe(false);
    expect(showsTrialBegan(row('subscription.created', null))).toBe(false);
  });

  it.each(['checkout.created', 'checkout.updated', 'checkout.expired'])('does not count a marked %s: it may never have been finished', (type) => {
    expect(showsTrialBegan(row(type, { trial: true }))).toBe(false);
  });

  it('counts the recorded start and use of a trial, not a name with "trial" in it', () => {
    expect(showsTrialBegan(row('teacher_trial_started'))).toBe(true);
    expect(showsTrialBegan(row('teacher_trial_active'))).toBe(true);
    expect(showsTrialBegan(row('teacher_trial_paywall_viewed'))).toBe(false);
    expect(showsTrialBegan(row('polar_trial_expiry_sent', { bucket: 't-0' }))).toBe(false);
  });
});
