import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOGROCKET_OPTIONS } from '../logRocketOptions';

const { browser, network } = LOGROCKET_OPTIONS;
const SITE = 'https://www.lexiclash.live';
const headers = { Authorization: 'Bearer FAKE', Cookie: 'sb-auth-token=FAKE', 'x-any-new-header': 'FAKE' };
const body = JSON.stringify({ access_token: 'FAKE', refresh_token: 'FAKE', user: { email: 'FAKE@example.com' } });

describe('LogRocket network recording', () => {
  it('keeps only the method and the masked address of a request', () => {
    const request = { reqId: 'r1', method: 'POST', url: `${SITE}/api/x?room=FAKE&page=2`, referrer: `${SITE}/?code=FAKE`, headers, body };
    expect(network.requestSanitizer(request)).toEqual({ reqId: 'r1', method: 'POST', url: `${SITE}/api/x?room=hidden&page=2`, headers: {} });
  });

  it('keeps only the method and the status of an answer', () => {
    const response = { reqId: 'r1', method: 'POST', status: 200, url: `${SITE}/api/x?code=FAKE`, headers: { 'set-cookie': 'FAKE' }, body };
    expect(network.responseSanitizer(response)).toEqual({ reqId: 'r1', method: 'POST', status: 200, headers: {} });
  });

  it.each([
    'https://project.supabase.co/auth/v1/token?grant_type=refresh_token',
    'https://project.supabase.co/auth/v1/user',
    '/api/auth/external-identity',
    `${SITE}/api/auth/attribution`,
  ])('drops the sign-in call %s', (url) => {
    expect(network.requestSanitizer({ reqId: 'r1', method: 'POST', url })).toBeNull();
  });
});

describe('LogRocket addresses', () => {
  const names = ['access_token', 'refresh_token', 'code', 'token_hash'];
  it.each(names.flatMap((name) => [`?a=1&${name}=FAKE`, `?${name}=FAKE&a=1`, `#${name}=FAKE&a=1`, `#a=1&${name}=FAKE`]))('hides %s in pages and requests', (tail) => {
    const url = `${SITE}/en/auth/callback${tail}`;
    for (const out of [browser.urlSanitizer(url), network.requestSanitizer({ reqId: 'r1', method: 'GET', url })!.url]) {
      expect(out).not.toContain('FAKE');
      expect(out).toContain('a=1');
    }
  });

  it('hides room and class codes', () => {
    expect(browser.urlSanitizer(`${SITE}/en/multiplayer?pin=FAKE&utm_source=mail`)).toBe(`${SITE}/en/multiplayer?pin=hidden&utm_source=mail`);
    expect(browser.urlSanitizer(`${SITE}/en/join/FAKE`)).toBe(`${SITE}/en/join/:token`);
  });
});

it('records no console lines and no typed text', () => {
  expect(LOGROCKET_OPTIONS.console.isEnabled).toBe(false);
  expect(LOGROCKET_OPTIONS.dom.inputSanitizer).toBe(true);
});

it('LogRocket starts with these options', () => {
  expect(readFileSync('app/essential-providers.tsx', 'utf8')).toMatch(/LogRocket\.init\([^)]*, LOGROCKET_OPTIONS\)/);
});
