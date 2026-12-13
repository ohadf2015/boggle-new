import { describe, it, expect } from 'vitest';
import { signupErrorKey } from '../signupErrorKey';

describe('signupErrorKey', () => {
  it('given the leaked-password message from Supabase, then it maps to our own explanation', () => {
    expect(signupErrorKey({ message: 'Password is known to be weak and easy to guess, please choose a different one.' }))
      .toBe('auth.inlineSignup.leakedPassword');
  });

  it('given the weak_password error code, then it maps to our own explanation', () => {
    expect(signupErrorKey({ message: 'anything', code: 'weak_password', reasons: ['pwned'] }))
      .toBe('auth.inlineSignup.leakedPassword');
  });

  it('given any other error, then it is left alone', () => {
    expect(signupErrorKey({ message: 'User already registered' })).toBeNull();
    expect(signupErrorKey(null)).toBeNull();
  });
});
