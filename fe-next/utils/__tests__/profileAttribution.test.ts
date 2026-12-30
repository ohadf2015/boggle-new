// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const getSession = vi.fn();
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: (...a: unknown[]) => getSession(...a) } },
}));
vi.mock('@/utils/logger', () => ({
  default: { warn: vi.fn(), info: vi.fn(), log: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import { persistProfileAttribution } from '../profileAttribution';
import { captureFirstTouch } from '../utmCapture';

/**
 * persistProfileAttribution (t_a80f937b): the OAuth-callback / email-confirm
 * persist path. Sends the stored first touch + signup surface to
 * /api/auth/attribution with the session bearer, never throws.
 */
describe('persistProfileAttribution', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    getSession.mockReset();
    getSession.mockResolvedValue({ data: { session: { access_token: 'tok-1' } } });
    window.history.replaceState({}, '', '/he?utm_source=google');
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('POSTs first touch + signup surface with the session bearer', async () => {
    captureFirstTouch(); // default now — must not be older than the 90d TTL
    fetchMock.mockResolvedValue({ ok: true, status: 200 });

    const ok = await persistProfileAttribution('results_inline');

    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/attribution');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer tok-1');
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({
      utm_source: 'google',
      landing_path: '/he?utm_source=google',
      signup_surface: 'results_inline',
    });
  });

  it('works without a stored first touch when only the surface is known', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    const ok = await persistProfileAttribution('header_or_menu');
    expect(ok).toBe(true);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.signup_surface).toBe('header_or_menu');
    expect(body.utm_source).toBeNull();
  });

  it('fills landing_path from signup metadata when this browser has no first touch', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    const ok = await persistProfileAttribution(null, {
      metadata: { signup_surface: 'edu_access', landing_path: '/en/education', language: 'en' },
    });
    expect(ok).toBe(true);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.signup_surface).toBe('edu_access');
    expect(body.landing_path).toBe('/en/education');
    expect(body.language).toBe('en');
  });

  it('skips the round-trip entirely when there is nothing to persist', async () => {
    const ok = await persistProfileAttribution(null);
    expect(ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends no Authorization header when there is no session (cookie path)', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    await persistProfileAttribution('edu_access');
    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers.Authorization).toBeUndefined();
  });

  it('returns false and never throws on network failure', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    await expect(persistProfileAttribution('header_or_menu')).resolves.toBe(false);
  });

  it('returns false on a non-2xx response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    await expect(persistProfileAttribution('header_or_menu')).resolves.toBe(false);
  });

  it('records the signup in Growth Radar only in the browser the server keyed it to', async () => {
    const capture = vi.fn();
    vi.stubGlobal('location', { pathname: '/en/education', hostname: 'www.lexiclash.live', search: '' });
    (window as unknown as { gr?: unknown }).gr = { capture };
    const signup = { source: 'header_or_menu', surface: 'header_or_menu', method: 'google', gr_distinct_id: 'mi7x2k3a-8f3k2l9q0zp1' };
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, signup }) });

    localStorage.setItem('gr_did', 'mi7x2k3a-otherbrowser');
    await persistProfileAttribution('header_or_menu');
    expect(capture).not.toHaveBeenCalled();

    localStorage.setItem('gr_did', signup.gr_distinct_id);
    await persistProfileAttribution('header_or_menu');
    expect(capture).toHaveBeenCalledTimes(1);
    expect(capture).toHaveBeenCalledWith('growth:signup_completed', expect.objectContaining({ source: 'header_or_menu', method: 'google' }));

    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, applied: [] }) });
    await persistProfileAttribution('header_or_menu');
    expect(capture).toHaveBeenCalledTimes(1);
    delete (window as unknown as { gr?: unknown }).gr;
  });

  describe('a signup this browser has just counted', () => {
    const capture = vi.fn();
    const newSignup = { method: 'google' } as const;
    beforeEach(() => {
      capture.mockReset();
      vi.stubGlobal('location', { pathname: '/es/friends', hostname: 'www.lexiclash.live', search: '' });
      (window as unknown as { gr?: unknown }).gr = { capture };
    });
    afterEach(() => { delete (window as unknown as { gr?: unknown }).gr; });

    it('is sent before the page can reload, also with no stored visitor id, and never names the account', async () => {
      fetchMock.mockReturnValue(new Promise(() => {}));
      void persistProfileAttribution('header_or_menu', { newSignup, metadata: { email: 'a@b.co', sub: 'user-1' } });
      expect(capture).toHaveBeenCalledTimes(1);
      expect(capture).toHaveBeenCalledWith('growth:signup_completed', { source: 'header_or_menu', surface: 'header_or_menu', method: 'google', page: '/es/friends' });
    });

    it.each([['/join/ABC123', '/join/:token'], ['/he/report/TOKEN', '/he/report/:token']])('hides the secret in %s from both records', async (pathname, page) => {
      vi.stubGlobal('location', { pathname, hostname: 'www.lexiclash.live', search: '' });
      fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true }) });
      await persistProfileAttribution('header_or_menu', { newSignup });
      expect(capture.mock.calls[0][1].page).toBe(page);
      expect(JSON.parse(fetchMock.mock.calls[0][1].body).page).toBe(page);
    });

    it('tells our server no visitor id when none is stored', async () => {
      fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true }) });
      await persistProfileAttribution('header_or_menu', { newSignup });
      expect(JSON.parse(fetchMock.mock.calls[0][1].body).gr_distinct_id).toBeNull();
    });

    it('is sent once when the server also answers', async () => {
      const id = 'mi7x2k3a-8f3k2l9q0zp1';
      localStorage.setItem('gr_did', id);
      fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, signup: { source: 'x', surface: 'x', method: 'google', gr_distinct_id: id } }) });
      await persistProfileAttribution('header_or_menu', { newSignup });
      expect(capture).toHaveBeenCalledTimes(1);
    });

    it('is left to the browser that signed up when the confirm link opens in another one', async () => {
      localStorage.setItem('gr_did', 'mi7x2k3a-otherbrowser');
      fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true }) });
      await persistProfileAttribution('header_or_menu', { newSignup, metadata: { gr_distinct_id: 'mi7x2k3a-8f3k2l9q0zp1' } });
      expect(capture).not.toHaveBeenCalled();
    });
  });
});
