import { describe, expect, it } from 'vitest';
import { emailLinkToken, callbackFailureReason } from '../emailLinkToken';

describe('emailLinkToken', () => {
  it('reads a magic-link token_hash so the link works in any browser', () => {
    const p = new URLSearchParams('token_hash=pkce_abc&type=magiclink&next=%2Fen%2Fteacher');
    expect(emailLinkToken(p)).toEqual({ tokenHash: 'pkce_abc', type: 'magiclink' });
  });

  it('accepts email and signup confirmations', () => {
    expect(emailLinkToken(new URLSearchParams('token_hash=x&type=email'))?.type).toBe('email');
    expect(emailLinkToken(new URLSearchParams('token_hash=x&type=signup'))?.type).toBe('signup');
  });

  it('leaves recovery and unknown types to their own flows', () => {
    expect(emailLinkToken(new URLSearchParams('token_hash=x&type=recovery'))).toBeNull();
    expect(emailLinkToken(new URLSearchParams('token_hash=x&type=weird'))).toBeNull();
    expect(emailLinkToken(new URLSearchParams('code=abc'))).toBeNull();
  });
});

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
