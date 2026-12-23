// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('signInReturn', () => {
  beforeEach(() => { sessionStorage.clear(); vi.resetModules(); });

  it('puts the player back in the room they signed in from, for one page load', async () => {
    (await import('../signInReturn')).rememberSignInRoom('ABC123');
    vi.resetModules();
    const back = await import('../signInReturn');
    expect(back.isSignInReturn('ABC123')).toBe(true);
    expect(back.isSignInReturn('ABC123')).toBe(true);
    expect(back.isSignInReturn('XYZ789')).toBe(false);
    vi.resetModules();
    expect((await import('../signInReturn')).isSignInReturn('ABC123')).toBe(false);
  });
});
