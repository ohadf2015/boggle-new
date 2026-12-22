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
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: (...a: unknown[]) => getSession(...a), exchangeCodeForSession: vi.fn(), verifyOtp: (...a: unknown[]) => verifyOtp(...a) } },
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

  it('a Google sign-in or an older link comes straight through with no extra tap', () => {
    query = 'code=abc&next=%2Fen%2Fteacher';
    render(<AuthCallbackPage />);
    expect(screen.queryByRole('button', { name: 'auth.callback.continueCta' })).toBeNull();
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

  it('an expired or already-used link returns with its reason so the page can explain it', async () => {
    query = 'token_hash=pkce_abc&type=magiclink&next=%2Fen%2Fteacher';
    verifyOtp.mockResolvedValue({ data: { session: null }, error: { code: 'otp_expired', message: 'Email link is invalid or has expired' } });
    render(<AuthCallbackPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'auth.callback.continueCta' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/teacher?auth_error=true&reason=otp_expired'));
  });
});
