// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { getGuestFingerprint } from '../guestPlayer';

describe('getGuestFingerprint', () => {
  beforeEach(() => localStorage.clear());

  it('Given two phones of the same model, locale and timezone, When each first plays, Then they get different guest ids', async () => {
    const first = await getGuestFingerprint();
    localStorage.clear(); // a second device: same traits, empty storage
    const second = await getGuestFingerprint();
    expect(first).not.toBe(second);
  });

  it('Given a stored guest id (including an old device hash), When asked again, Then it is kept', async () => {
    localStorage.setItem('lexiclash_guest_fingerprint', 'abc123');
    expect(await getGuestFingerprint()).toBe('abc123');
  });
});
