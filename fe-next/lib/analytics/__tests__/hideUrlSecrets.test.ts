// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hideFirstAddress, posthogBeforeSend } from '@/utils/posthogBeforeSend';
import { getRumBeaconScript } from '../rumBeaconScript';
import { hideSignInParams, hideUrlSecrets, hideUrlSecretsDeep, PRIVATE_PATHS } from '../hideUrlSecrets';

describe('hideUrlSecrets', () => {
  it('hides sign-in values wherever they sit in an address and keeps the rest', () => {
    expect(hideUrlSecrets('https://x.test/en?code=SECRET&next=%2Fen%3Fcode%3DSECRET%26a%3D1&utm_source=mail#access_token=SECRET&refresh_token=SECRET'))
      .toBe('https://x.test/en?code=hidden&next=%2Fen%3Fcode%3Dhidden%26a%3D1&utm_source=mail#access_token=hidden&refresh_token=hidden');
    expect(hideUrlSecrets('https://x.test/en?error_code=otp_expired&zipcode=1')).toBe('https://x.test/en?error_code=otp_expired&zipcode=1');
  });

  it('cleans the query a server error report carries', () => {
    expect(hideUrlSecretsDeep({ request: { query_string: 'token_hash=SECRET&type=email' }, query: { token_hash: 'SECRET' }, code: 'E1' }))
      .toEqual({ request: { query_string: 'token_hash=hidden&type=email' }, query: { token_hash: 'hidden' }, code: 'E1' });
  });

  it('reaches nested values and keys, and leaves dates alone', () => {
    const at = new Date(0);
    expect(hideUrlSecretsDeep({ at, $set_once: { u: '/a?code=SECRET' }, $heatmap_data: { '/a?token_hash=SECRET': [{ x: 1 }] } }))
      .toEqual({ at, $set_once: { u: '/a?code=hidden' }, $heatmap_data: { '/a?token_hash=hidden': [{ x: 1 }] } });
  });
});

describe('report links and join codes', () => {
  it('hides a room or class code in the query, but not in the address bar', () => {
    expect(hideUrlSecrets('https://x.test/en/multiplayer?room=ABCD&classroom=true')).toBe('https://x.test/en/multiplayer?room=hidden&classroom=true');
    expect(hideUrlSecrets('/en/join?pin=ABCD&x=1')).toBe('/en/join?pin=hidden&x=1');
    expect(hideUrlSecrets('/multiplayer?join=ABC123')).toBe('/multiplayer?join=hidden');
    expect(hideUrlSecrets('/en/education/classroom-game?join=1')).toBe('/en/education/classroom-game?join=1');
    expect(hideUrlSecrets('?next=%2Fen%2Fx%3Fjoin%3D1%26room%3DABCD&join=AB')).toBe('?next=%2Fen%2Fx%3Fjoin%3D1%26room%3Dhidden&join=hidden');
    expect(hideUrlSecrets('/en/multiplayer?room=ABCD&utm_source=mail&ref=x')).toBe('/en/multiplayer?room=hidden&utm_source=mail&ref=x');
    expect(hideSignInParams('/en/multiplayer?room=ABCD')).toBe('/en/multiplayer?room=ABCD');
  });

  it.each([
    ['/join/ABC123', '/join/:token'],
    ['/he/report/eyJhbGciOi.J9-x_y', '/he/report/:token'],
    ...['en', 'sv', 'ja', 'es', 'ru'].map((l) => [`/${l}/join/ABC123`, `/${l}/join/:token`]),
    ['https://www.lexiclash.live/en/join/ABC123?utm_source=x#a', 'https://www.lexiclash.live/en/join/:token?utm_source=x#a'],
    ['www.lexiclash.live/he/report/TOKEN/print', 'www.lexiclash.live/he/report/:token/print'],
    ['https://x.test/en?next=%2Fen%2Fjoin%2FABC123%3Fa%3D1&b=1', 'https://x.test/en?next=%2Fen%2Fjoin%2F:token%3Fa%3D1&b=1'],
    ['a:attr__href="/es/join/ABC123"nth-child="1"', 'a:attr__href="/es/join/:token"nth-child="1"'],
    ['/he/report/:token', '/he/report/:token'],
  ])('%s', (raw, hidden) => {
    expect(hideUrlSecrets(raw)).toBe(hidden);
  });

  it.each([
    '/en/join', '/en/join/', '/teacher/report/week', '/en/blog/join/us', '/en/joined/ABC123',
    'app:///_next/static/chunks/app/[locale]/join/[code]/page.js',
    'https://www.lexiclash.live/_next/static/chunks/app/%5Blocale%5D/report/%5Btoken%5D/page-1a2b.js',
  ])('leaves %s alone', (path) => {
    expect(hideUrlSecrets(path)).toBe(path);
  });

  it('never rewrites the path the page itself runs on', () => {
    expect(hideSignInParams('https://x.test/en/join/ABC123?code=SECRET')).toBe('https://x.test/en/join/ABC123?code=hidden');
  });

  it('gives gr.js both sections in every language, and the fields that open a room', () => {
    expect(PRIVATE_PATHS.split(',')).toHaveLength(17);
    expect(PRIVATE_PATHS.split(',').slice(-3)).toEqual(['?room', '?pin', '?join']);
    expect(PRIVATE_PATHS).toContain('/join/,');
    expect(PRIVATE_PATHS).toContain('/he/report/');
  });

  it('the beacon in the head hides them', () => {
    const sent: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_: unknown, init?: { body?: unknown }) => { sent.push(String(init?.body)); return new Response('{}'); }));
    vi.stubGlobal('navigator', { ...window.navigator, sendBeacon: undefined });
    window.history.replaceState(null, '', '/he/report/SECRET');
    new Function(getRumBeaconScript('IL', 'phc_test'))();
    expect(sent.join()).toContain('/he/report/:token');
    expect(sent.join()).not.toContain('SECRET');
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
  });
});

describe('what leaves the browser', () => {
  const SECRETS = '?token_hash=SECRETA&type=email&code=SECRETB#access_token=SECRETC&refresh_token=SECRETD';
  let sent: string[];

  beforeEach(() => {
    sent = [];
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', `/en/join/SECRETE${SECRETS}`);
    vi.stubGlobal('fetch', vi.fn(async (url: unknown, init?: { body?: unknown }) => {
      sent.push(String(url), String(init?.body ?? ''));
      return new Response('{}', { status: 200 });
    }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('posthog-js sends no sign-in value in any event', async () => {
    vi.resetModules();
    const { default: posthog } = await import('posthog-js'); // keeps the fetch it finds at load
    const ph = posthog.init('phc_test', {
      api_host: 'https://ph.test', api_transport: 'fetch', disable_compression: true, request_batching: false,
      advanced_disable_flags: true, disable_external_dependency_loading: true, capture_pageview: false,
      opt_out_useragent_filter: true, before_send: posthogBeforeSend,
    }, 'secrets')!;
    ph.capture('$pageview', { $current_url: window.location.href });
    ph.capture('auth_email_link_opened', { $set: { last: window.location.href }, $heatmap_data: { [window.location.href]: [] } });
    ph.identify('user-1');
    await vi.waitFor(() => expect(sent.join()).toContain('$identify'));
    const all = decodeURIComponent(sent.join('\n'));
    expect(all).toContain('auth_email_link_opened');
    expect(all).toContain('code=hidden');
    expect(all).not.toMatch(/SECRET/);
  });

  it('its flag requests hide the first address', async () => {
    vi.resetModules();
    const { default: posthog } = await import('posthog-js');
    const ph = posthog.init('phc_flags', {
      api_host: 'https://ph.test', api_transport: 'fetch', disable_compression: true, request_batching: false,
      disable_external_dependency_loading: true, capture_pageview: false,
      opt_out_useragent_filter: true, before_send: posthogBeforeSend, loaded: hideFirstAddress,
    }, 'flags')!;
    ph.capture('$pageview');
    ph.reloadFeatureFlags();
    await vi.waitFor(() => expect(sent.join()).toContain('$initial_pathname'), { timeout: 5000 });
    expect(sent.join()).toContain('$pageview');
    expect(decodeURIComponent(sent.join('\n'))).not.toMatch(/SECRET/);
  });

  it('the beacon in the head sends none either', () => {
    vi.stubGlobal('navigator', { ...window.navigator, sendBeacon: undefined });
    new Function(getRumBeaconScript('IL', 'phc_test'))();
    expect(sent.join()).toContain('page_cold_start');
    expect(sent.join()).not.toMatch(/SECRET/);
  });
});
