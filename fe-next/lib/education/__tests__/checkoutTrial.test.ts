import { describe, expect, it } from 'vitest';
import { isAtCapCheckoutPlacement, resolveSharedCheckoutTrial, sharedCheckoutTrialFlag } from '@/lib/education/checkoutTrial';

describe('sharedCheckoutTrialFlag', () => {
  it('Given the AI list limit, When checkout opens from it, Then it is treated as a cap wall that asks for the trial', () => {
    expect(isAtCapCheckoutPlacement('ai_list_limit')).toBe(true);
  });

  it('keeps a trial ask that the caller already made', () => {
    expect(sharedCheckoutTrialFlag({ trial: true, placement: 'dashboard_trial_offer' })).toBe(true);
  });

  it('does not invent a trial for a paid CTA', () => {
    expect(sharedCheckoutTrialFlag({ trial: false, placement: 'dashboard_trial_ended' })).toBe(false);
    expect(sharedCheckoutTrialFlag({})).toBe(false);
  });

  it('asks for a trial at the class wall even when the modal sends trial:false', () => {
    expect(sharedCheckoutTrialFlag({ trial: false, placement: 'class_limit_modal' })).toBe(true);
    expect(sharedCheckoutTrialFlag({ trial: false, placement: 'student_limit_modal' })).toBe(true);
    expect(sharedCheckoutTrialFlag({ placement: 'class_cap_meter' })).toBe(true);
  });
});

describe('resolveSharedCheckoutTrial', () => {
  const now = Date.parse('2026-12-09T00:00:00Z');

  it('gives the class wall a 14-day trial after the free access window ended', () => {
    expect(resolveSharedCheckoutTrial({
      placement: 'class_limit_modal',
      requestedTrial: false,
      accessTrialExpiresAt: '2026-12-01T00:00:00Z',
      polarTrialBlocked: false,
      nowMs: now,
    })).toEqual({ allowTrial: true, trialDays: 14 });
  });

  it('does not hand a second Polar trial to a teacher who already used one', () => {
    expect(resolveSharedCheckoutTrial({
      placement: 'class_limit_modal',
      requestedTrial: false,
      accessTrialExpiresAt: null,
      polarTrialBlocked: true,
      nowMs: now,
    })).toEqual({ allowTrial: false });
  });

  it('leaves a non-cap paid checkout paid after the access window ended', () => {
    expect(resolveSharedCheckoutTrial({
      placement: null,
      requestedTrial: true,
      accessTrialExpiresAt: '2026-12-01T00:00:00Z',
      polarTrialBlocked: false,
      nowMs: now,
    })).toEqual({ allowTrial: false });
  });
});
