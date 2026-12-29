// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('@/utils/growthTracking', () => ({
  trackSignupPromptClicked: vi.fn(),
  trackSignupFailed: vi.fn(),
}));

const signInWithGoogle = vi.fn();
vi.mock('@/lib/auth/loadAuthClient', () => ({
  loadAuthClient: () => Promise.resolve({ signInWithGoogle }),
  AuthClientLoadError: class AuthClientLoadError extends Error {
    constructor(cause: unknown) {
      super('Could not load the sign-in client');
      this.cause = cause;
      this.name = 'AuthClientLoadError';
    }
    cause: unknown;
  },
}));

vi.mock('@/utils/platform', () => ({ isNative: () => false }));
vi.mock('@/utils/logger', () => ({
  default: { log: vi.fn(), warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key }),
}));
vi.mock('@/components/auth/shared/authModalProviders', () => ({
  isMicrosoftSsoEnabled: () => false,
}));

import { useOAuthSignIn } from '../useOAuthSignIn';

describe('the sign-in button while the browser is leaving for Google', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  async function pressed(result: { error: { message: string } | null }) {
    signInWithGoogle.mockResolvedValue(result);
    const hook = renderHook(() => useOAuthSignIn());
    await act(async () => { await hook.result.current.signIn('google'); });
    return hook.result;
  }

  it('stays busy after the redirect has started, and gives up if the page never leaves', async () => {
    const result = await pressed({ error: null });
    expect(result.current.loadingProvider).toBe('google');
    act(() => { vi.advanceTimersByTime(10_000); });
    expect(result.current.loadingProvider).toBeNull();
  });

  it('is ready at once when the visitor comes back with the Back button', async () => {
    const result = await pressed({ error: null });
    act(() => { window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })); });
    expect(result.current.loadingProvider).toBeNull();
  });

  it('is ready at once when sign-in failed', async () => {
    const result = await pressed({ error: { message: 'nope' } });
    expect(result.current.loadingProvider).toBeNull();
    expect(result.current.error).toBeTruthy();
  });
});
