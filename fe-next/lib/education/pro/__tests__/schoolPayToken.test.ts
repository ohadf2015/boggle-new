import { describe, it, expect } from 'vitest';
import { SCHOOL_PAY_TTL_MS, signSchoolPay, verifySchoolPay } from '../schoolPayToken';
import { signDunningRecover } from '@/lib/education/dunningEscalation';

const U = '89b8b182-b0b7-430c-9168-178da59b742c';
const NOW = 1_800_000_000_000;

describe('school pay token', () => {
  it('round-trips the teacher id', () => {
    expect(verifySchoolPay(signSchoolPay(U, 's', NOW), 's', NOW)).toBe(U);
  });
  it('rejects another secret, an edited token, an expired one and an empty secret', () => {
    const t = signSchoolPay(U, 's', NOW);
    expect(verifySchoolPay(t, 'other', NOW)).toBeNull();
    expect(verifySchoolPay(`x${t}`, 's', NOW)).toBeNull();
    expect(verifySchoolPay(t, 's', NOW + SCHOOL_PAY_TTL_MS + 1)).toBeNull();
    expect(verifySchoolPay(t, '', NOW)).toBeNull();
  });
  it('rejects a card-recovery token signed with the same secret', () => {
    expect(verifySchoolPay(signDunningRecover({ userId: U, day: 1, exp: NOW + 1000 }, 's'), 's', NOW)).toBeNull();
  });
});
