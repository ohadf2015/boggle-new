import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';

const replace = vi.fn();
let query = '';
const trackGrowthEvent = vi.hoisted(() => vi.fn());

vi.mock('@/utils/growthTracking', () => ({
  trackGrowthEvent: (...args: unknown[]) => trackGrowthEvent(...args),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(query),
  useParams: () => ({ locale: 'en' }),
}));
const getSession = vi.fn();
const verifyOtp = vi.fn();
const setSession = vi.fn();
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: (...a: unknown[]) => getSession(...a), exchangeCodeForSession: vi.fn(), setSession: (...a: unknown[]) => setSession(...a), verifyOtp: (...a: unknown[]) => verifyOtp(...a) } },
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));
vi.mock('@/components/ui/PageLoader', () => ({ PageLoader: () => null }));
vi.mock('@/utils/crossTabAuthSync', () => ({
  tryAcquireCodeLock: () => true,
  isCodeLockedByOther: () => false,
  releaseCodeLock: vi.fn(),
  broadcastAuthSuccess: vi.fn(),
  broadcastAuthFailed: vi.fn(),
  subscribeToAuthSync: () => () => {},
  initCrossTabAuthSync: vi.fn(),
}));

import AuthCallbackPage from '../page';

describe('auth callback: email link opened in another browser', () => {
  beforeEach(() => {
    replace.mockClear();
    verifyOtp.mockReset();
    getSession.mockResolvedValue({ data: { session: null } });
    sessionStorage.clear();
  });

  it('a mail scanner opening the link does not use it up', async () => {
    query = 'token_hash=pkce_abc&type=email&next=%2Fen%2Fteacher';
    render(<AuthCallbackPage />);
    await screen.findByRole('button', { name: 'auth.callback.continueCta' });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(verifyOtp).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('a Google sign-in or an older link comes straight through with no extra tap', async () => {
    query = 'code=abc&next=%2Fen%2Fteacher';
    getSession.mockResolvedValue({ data: { session: { user: { id: 't1' } } } });
    render(<AuthCallbackPage />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/teacher'));
    expect(screen.queryByRole('button', { name: 'auth.callback.continueCta' })).toBeNull();
  });

  describe('a student confirming a corrected email', () => {
    afterEach(() => window.history.replaceState(null, '', '/'));

    it('lands signed in on their class', async () => {
      query = 'next=%2Fen%2Fjoin%2FAB12CD';
      window.history.replaceState(null, '', '/en/auth/callback?next=%2Fen%2Fjoin%2FAB12CD#access_token=a&refresh_token=r');
      setSession.mockResolvedValue({ data: { session: { user: { id: 's1' } } }, error: null });
      render(<AuthCallbackPage />);
      await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/join/AB12CD'), { timeout: 5000 });
    });

    it('still gets back to their class when the link has expired', async () => {
      query = 'next=%2Fen%2Fjoin%2FAB12CD';
      window.history.replaceState(null, '', '/en/auth/callback?next=%2Fen%2Fjoin%2FAB12CD#error=access_denied&error_code=otp_expired');
      render(<AuthCallbackPage />);
      await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/join/AB12CD?auth_error=true&reason=otp_expired'), { timeout: 6000 });
    }, 10000);
  });

  it('signs the teacher in from a token_hash link without the original browser', async () => {
    query = 'token_hash=pkce_abc&type=magiclink&next=%2Fen%2Fteacher';
    verifyOtp.mockResolvedValue({ data: { session: { user: { id: 't1' } } }, error: null });
    render(<AuthCallbackPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'auth.callback.continueCta' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/teacher'));
    expect(verifyOtp).toHaveBeenCalledTimes(1);
    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: 'pkce_abc', type: 'magiclink' });
  });

  it('uses the token held in memory once the address no longer has it', async () => {
    query = 'email_link=1&next=%2Fen%2Fteacher';
    (window as { __lcEmailLink?: unknown }).__lcEmailLink = { tokenHash: 'pkce_held', type: 'email' };
    verifyOtp.mockResolvedValue({ data: { session: { user: { id: 't1' } } }, error: null });
    render(<React.StrictMode><AuthCallbackPage /></React.StrictMode>);
    fireEvent.click(await screen.findByRole('button', { name: 'auth.callback.continueCta' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/teacher'));
    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: 'pkce_held', type: 'email' });
    expect((window as { __lcEmailLink?: unknown }).__lcEmailLink).toBeUndefined();
  });

  it('leaving without tapping Continue forgets the token', async () => {
    query = 'email_link=1&next=%2Fen%2Fteacher';
    (window as { __lcEmailLink?: unknown }).__lcEmailLink = { tokenHash: 'pkce_held', type: 'email' };
    const page = render(<AuthCallbackPage />);
    await screen.findByRole('button', { name: 'auth.callback.continueCta' });
    page.unmount();
    expect((window as { __lcEmailLink?: unknown }).__lcEmailLink).toBeUndefined();
  });

  it('a reload while waiting goes back to sign-in with the reason', async () => {
    query = 'email_link=1&next=%2Fen%2Fteacher';
    render(<AuthCallbackPage />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/teacher?auth_error=true&reason=link_reloaded'));
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it('an expired or already-used link returns with its reason so the page can explain it', async () => {
    query = 'token_hash=pkce_abc&type=magiclink&next=%2Fen%2Fteacher';
    verifyOtp.mockResolvedValue({ data: { session: null }, error: { code: 'otp_expired', message: 'Email link is invalid or has expired' } });
    render(<AuthCallbackPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'auth.callback.continueCta' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/teacher?auth_error=true&reason=otp_expired'));
  });
});
