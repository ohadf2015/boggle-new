import { describe, it, expect, beforeEach } from 'vitest';
import { SIGNED_IN_CLASS, SIGNED_IN_HINT_SCRIPT } from '../signedInHint';

const run = () => {
  new Function(SIGNED_IN_HINT_SCRIPT)();
  return document.documentElement.classList.contains(SIGNED_IN_CLASS);
};

describe('SIGNED_IN_HINT_SCRIPT', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    document.cookie = 'sb-proj-auth-token=; max-age=0';
  });

  it('marks a stored session, so the guest sign-in row holds no room', () => {
    document.cookie = `sb-proj-auth-token=base64-${btoa(JSON.stringify({ access_token: 'x' }))}`;
    expect(run()).toBe(true);
  });

  it('leaves a guest unmarked, so the row keeps its room', () => {
    expect(run()).toBe(false);
  });
});
