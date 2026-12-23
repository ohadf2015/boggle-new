// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { EMAIL_LINK_SCRIPT, forgetEmailLink, readEmailLink, stashEmailLink } from '../emailLink';

const run = () => new Function(EMAIL_LINK_SCRIPT)();
const search = () => new URLSearchParams(window.location.search);

afterEach(() => {
  forgetEmailLink();
  window.history.replaceState(null, '', '/');
});

describe('email link token', () => {
  it('leaves the address before anything else runs, and is still there for Continue', () => {
    window.history.replaceState(null, '', '/en/auth/callback?next=%2Fen%2Fteacher&token_hash=pkce_abc&type=email#x');
    run();
    expect(window.location.href).not.toContain('pkce_abc');
    expect(search().get('next')).toBe('/en/teacher');
    expect(window.location.hash).toBe('#x');
    expect(readEmailLink(search())).toEqual({ tokenHash: 'pkce_abc', type: 'email' });
  });

  it('leaves every other page and a Google return alone', () => {
    for (const path of ['/en?token_hash=abc&type=recovery', '/en/auth/callback?code=abc']) {
      window.history.replaceState(null, '', path);
      run();
      expect(window.location.pathname + window.location.search).toBe(path);
    }
  });

  it('is gone after a reload', () => {
    expect(readEmailLink(new URLSearchParams('email_link=1'))).toBeNull();
  });

  it('is taken out of a link the app opens itself', () => {
    const route = stashEmailLink('/en/auth/callback?token_hash=pkce_abc&type=signup&next=%2Fen');
    expect(route).toBe('/en/auth/callback?next=%2Fen&email_link=1');
    expect(readEmailLink(new URLSearchParams(route.split('?')[1]))?.type).toBe('signup');
  });

  it('is never mixed into a different sign-in', () => {
    stashEmailLink('/en/auth/callback?token_hash=pkce_abc&type=email');
    expect(readEmailLink(new URLSearchParams('code=abc'))).toBeNull();
  });

  it('is read from the address on the server, and only for the types sign-in emails use', () => {
    expect(readEmailLink(new URLSearchParams('token_hash=x&type=magiclink'))).toEqual({ tokenHash: 'x', type: 'magiclink' });
    expect(readEmailLink(new URLSearchParams('token_hash=x&type=recovery'))).toBeNull();
  });
});
