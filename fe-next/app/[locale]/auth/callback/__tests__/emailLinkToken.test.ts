import { describe, expect, it } from 'vitest';
import { callbackFailureReason } from '../emailLinkToken';

describe('callbackFailureReason', () => {
  it('prefers the specific error_code (an expired or already-used link)', () => {
    expect(callbackFailureReason('?error=access_denied&error_code=otp_expired', '')).toBe('otp_expired');
  });

  it('reads Supabase errors from the hash', () => {
    expect(callbackFailureReason('', '#error=access_denied&error_code=otp_expired')).toBe('otp_expired');
  });

  it('falls back to the provider error, then null', () => {
    expect(callbackFailureReason('?error=access_denied', '')).toBe('access_denied');
    expect(callbackFailureReason('?code=abc', '')).toBeNull();
  });
});
