import { describe, it, expect } from 'vitest';
import { capCheckoutRequestsTrial } from '@/lib/education/teacherPlanGate';

describe('capCheckoutRequestsTrial', () => {
  it('sends trial:true for a trial-eligible teacher at the class wall', () => {
    expect(capCheckoutRequestsTrial({ trialUsed: false, accessTrialEnded: false, hasPro: false })).toBe(true);
  });

  it('sends trial:false once the trial is used', () => {
    expect(capCheckoutRequestsTrial({ trialUsed: true, accessTrialEnded: false, hasPro: false })).toBe(false);
  });

  it('sends trial:false after the free access window has ended', () => {
    expect(capCheckoutRequestsTrial({ trialUsed: false, accessTrialEnded: true, hasPro: false })).toBe(false);
  });

  it('does not offer a trial to a teacher who already has Pro', () => {
    expect(capCheckoutRequestsTrial({ trialUsed: false, accessTrialEnded: false, hasPro: true })).toBe(false);
  });
});
