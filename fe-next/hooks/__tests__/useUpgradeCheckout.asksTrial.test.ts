import { upgradeAsksTrial } from '../useUpgradeCheckout';

describe('upgradeAsksTrial', () => {
  it('a cap-wall entry asks for a trial for a teacher who never used one', () => {
    expect(upgradeAsksTrial({ trial: false, year: false, entrySource: 'class_cap_meter', trialUsed: false })).toBe(true);
  });

  it('a cap-wall entry does not promise a trial to a teacher who already used one (server opens a paid checkout)', () => {
    expect(upgradeAsksTrial({ trial: false, year: false, entrySource: 'class_cap_meter', trialUsed: true })).toBe(false);
    expect(upgradeAsksTrial({ trial: true, year: false, entrySource: 'student_cap_dashboard', trialUsed: true })).toBe(false);
  });

  it('keeps the caller trial choice off cap walls', () => {
    expect(upgradeAsksTrial({ trial: true, year: false, entrySource: 'trial_ending_card' })).toBe(true);
    expect(upgradeAsksTrial({ trial: false, year: false, entrySource: null })).toBe(false);
  });

  it('the year plan is never a trial', () => {
    expect(upgradeAsksTrial({ trial: true, year: true, entrySource: 'class_cap_meter', trialUsed: false })).toBe(false);
  });
});
