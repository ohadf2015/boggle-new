// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  generateOneTapNonce,
  exchangeGoogleOneTapCredential,
  shouldEnableGoogleOneTap,
  createOneTapCallback,
  ensureGoogleIdInitialized,
  __resetGoogleIdInitForTests,
} from '../googleOneTap';
import { gsiClientSrc, __resetGsiClientSrcForTests } from '../gsiSrc';

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

describe('generateOneTapNonce', () => {
  it('returns a raw nonce and its SHA-256 hex hash', async () => {
    const { rawNonce, hashedNonce } = await generateOneTapNonce();

    expect(typeof rawNonce).toBe('string');
    expect(rawNonce.length).toBeGreaterThanOrEqual(32);
    expect(hashedNonce).toBe(await sha256Hex(rawNonce));
  });

  it('produces a different raw nonce on each call', async () => {
    const a = await generateOneTapNonce();
    const b = await generateOneTapNonce();
    expect(a.rawNonce).not.toBe(b.rawNonce);
  });
});

describe('exchangeGoogleOneTapCredential', () => {
  it('exchanges the Google credential for a Supabase session using the RAW nonce', async () => {
    const signInWithIdToken = vi
      .fn()
      .mockResolvedValue({ data: { session: { access_token: 'x' } }, error: null });

    const result = await exchangeGoogleOneTapCredential('id-token-abc', 'raw-nonce-123', {
      signInWithIdToken,
    });

    expect(signInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'id-token-abc',
      nonce: 'raw-nonce-123',
    });
    expect(result).toEqual({ success: true });
  });

  it('links Google onto an anonymous classroom session instead of opening a second account', async () => {
    const signInWithIdToken = vi.fn();
    const linkIdentity = vi.fn().mockResolvedValue({ data: { session: { access_token: 'linked' } }, error: null });
    const refreshSession = vi.fn().mockResolvedValue({ data: {}, error: null });
    const getSession = vi.fn().mockResolvedValue({
      data: { session: { user: { is_anonymous: true } } },
    });

    const result = await exchangeGoogleOneTapCredential('id-token-abc', 'raw-nonce-123', {
      signInWithIdToken,
      getSession,
      linkIdentity,
      refreshSession,
    });

    expect(linkIdentity).toHaveBeenCalledWith({
      provider: 'google',
      token: 'id-token-abc',
      nonce: 'raw-nonce-123',
    });
    expect(signInWithIdToken).not.toHaveBeenCalled();
    expect(refreshSession).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ success: true });
  });

  it('does not replace the class session when the link fails', async () => {
    const signInWithIdToken = vi.fn();
    const linkIdentity = vi.fn().mockResolvedValue({
      data: { session: null },
      error: { message: 'Manual linking is disabled' },
    });
    const getSession = vi.fn().mockResolvedValue({
      data: { session: { user: { is_anonymous: true } } },
    });

    const result = await exchangeGoogleOneTapCredential('t', 'n', {
      signInWithIdToken,
      getSession,
      linkIdentity,
    });

    expect(signInWithIdToken).not.toHaveBeenCalled();
    expect(result).toEqual({ success: false, error: 'link_failed' });
  });

  describe('when a class guest cannot get that Google account added', () => {
    const guestAuth = (error: { message: string; code?: string }) => ({
      getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'guest-1', is_anonymous: true } } } }),
      linkIdentity: vi.fn().mockResolvedValue({ data: { session: null }, error }),
      signInWithIdToken: vi.fn(),
    });
    beforeEach(() => sessionStorage.clear());

    it.each(['/en/education/live', '/he/multiplayer', '/en/student', '/en'])('an account that already exists is said, never opened by itself, on %s', async (path) => {
      window.history.replaceState({}, '', path);
      const auth = guestAuth({ message: 'Identity is already linked to another user', code: 'identity_already_exists' });
      expect(await exchangeGoogleOneTapCredential('t', 'n', auth)).toEqual({
        success: false, error: 'identity_already_exists', accountExists: true,
      });
      expect(sessionStorage.getItem('lc_class_save')).toBe('exists:guest-1');
      expect(auth.signInWithIdToken).not.toHaveBeenCalled();
      expect((await auth.getSession()).data.session.user.id).toBe('guest-1');
    });

    it('any other refusal is a plain failure without the raw message, and they stay the same guest', async () => {
      const auth = guestAuth({ message: 'pq: internal detail' });
      expect(await exchangeGoogleOneTapCredential('t', 'n', auth)).toEqual({ success: false, error: 'link_failed' });
      expect(auth.signInWithIdToken).not.toHaveBeenCalled();
      expect((await auth.getSession()).data.session.user.id).toBe('guest-1');
      expect(sessionStorage.getItem('lc_class_save')).toBeNull();
    });
  });

  it('returns the error message when Supabase rejects the token', async () => {
    const signInWithIdToken = vi
      .fn()
      .mockResolvedValue({ data: { session: null }, error: { message: 'bad token' } });

    const result = await exchangeGoogleOneTapCredential('t', 'n', { signInWithIdToken });

    expect(result).toEqual({ success: false, error: 'bad token' });
  });

  it('fails gracefully when no auth client is available', async () => {
    const result = await exchangeGoogleOneTapCredential('t', 'n', null);
    expect(result.success).toBe(false);
  });
});

describe('createOneTapCallback', () => {
  it('exchanges the credential and calls onSuccess on success', async () => {
    const exchange = vi.fn().mockResolvedValue({ success: true });
    const onSuccess = vi.fn();
    const onError = vi.fn();

    const cb = createOneTapCallback({ rawNonce: 'raw-1', onSuccess, onError, exchange });
    await cb({ credential: 'tok-1' });

    expect(exchange).toHaveBeenCalledWith('tok-1', 'raw-1');
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it('calls onError with the message on failure', async () => {
    const exchange = vi.fn().mockResolvedValue({ success: false, error: 'bad token' });
    const onSuccess = vi.fn();
    const onError = vi.fn();

    const cb = createOneTapCallback({ rawNonce: 'raw-1', onSuccess, onError, exchange });
    await cb({ credential: 'tok-1' });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith('bad token', undefined);
  });

  it('ignores a response with no credential', async () => {
    const exchange = vi.fn();
    const cb = createOneTapCallback({ rawNonce: 'raw-1', onSuccess: vi.fn(), onError: vi.fn(), exchange });
    await cb({ credential: undefined });
    expect(exchange).not.toHaveBeenCalled();
  });
});

describe('ensureGoogleIdInitialized', () => {
  beforeEach(() => __resetGoogleIdInitForTests());

  function makeGoogle() {
    return {
      accounts: { id: { initialize: vi.fn(), prompt: vi.fn(), renderButton: vi.fn() } },
    };
  }

  it('initializes GIS once with our client id, a nonce, FedCM, and a callback', async () => {
    const google = makeGoogle();
    await ensureGoogleIdInitialized(google, 'cid-123');

    expect(google.accounts.id.initialize).toHaveBeenCalledTimes(1);
    const cfg = google.accounts.id.initialize.mock.calls[0][0];
    expect(cfg.client_id).toBe('cid-123');
    expect(typeof cfg.nonce).toBe('string');
    expect(cfg.nonce.length).toBeGreaterThan(0);
    expect(cfg.use_fedcm_for_prompt).toBe(true);
    expect(typeof cfg.callback).toBe('function');
  });

  it('is idempotent — a second call does not re-initialize', async () => {
    const google = makeGoogle();
    await ensureGoogleIdInitialized(google, 'cid-123');
    await ensureGoogleIdInitialized(google, 'cid-123');
    expect(google.accounts.id.initialize).toHaveBeenCalledTimes(1);
  });
});

describe('shouldEnableGoogleOneTap', () => {
  const base = {
    isNativePlatform: false,
    clientId: 'client-123.apps.googleusercontent.com',
    supabaseConfigured: true,
    isAuthenticated: false,
  };

  it('enables on web for a configured, unauthenticated user', () => {
    expect(shouldEnableGoogleOneTap(base)).toBe(true);
  });

  it('disables on the native (Capacitor) platform', () => {
    expect(shouldEnableGoogleOneTap({ ...base, isNativePlatform: true })).toBe(false);
  });

  it('disables when the Google client id is missing', () => {
    expect(shouldEnableGoogleOneTap({ ...base, clientId: '' })).toBe(false);
  });

  it('disables when Supabase is not configured', () => {
    expect(shouldEnableGoogleOneTap({ ...base, supabaseConfigured: false })).toBe(false);
  });

  it('disables when the user is already authenticated', () => {
    expect(shouldEnableGoogleOneTap({ ...base, isAuthenticated: true })).toBe(false);
  });

  it.each(['/report/abc.def', '/en/report/abc.def', '/he/report/abc.def', '/report'])(
    'never prompts a parent on the no-login report link %s',
    (pathname) => {
      expect(shouldEnableGoogleOneTap({ ...base, pathname })).toBe(false);
    },
  );

  it.each(['/en', '/en/education', '/reports', '/en/reporting'])('still prompts on %s', (pathname) => {
    expect(shouldEnableGoogleOneTap({ ...base, pathname })).toBe(true);
  });
});

describe('gsiClientSrc', () => {
  beforeEach(() => __resetGsiClientSrcForTests());

  it('keeps the first language for the page so a language switch never loads a second GSI copy', () => {
    expect(gsiClientSrc('en')).toBe('https://accounts.google.com/gsi/client?hl=en');
    expect(gsiClientSrc('es')).toBe('https://accounts.google.com/gsi/client?hl=en');
  });
});
