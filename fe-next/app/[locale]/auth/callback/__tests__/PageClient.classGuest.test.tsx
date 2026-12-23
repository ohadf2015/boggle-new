import React from 'react';
import { render, waitFor } from '@testing-library/react';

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
const exchange = vi.fn();
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: (...a: unknown[]) => getSession(...a), exchangeCodeForSession: (...a: unknown[]) => exchange(...a) } },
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

import AuthCallbackPageClient from '../PageClient';

describe('auth callback: a class guest coming back from Google', () => {
  beforeEach(() => {
    replace.mockClear();
    exchange.mockReset();
    sessionStorage.clear();
    getSession.mockResolvedValue({ data: { session: { user: { id: 'guest', is_anonymous: true } } } });
  });

  it('finishes the sign-in instead of taking the guest session for the answer', async () => {
    query = 'code=abc&next=%2Fen%2Fstudent';
    exchange.mockResolvedValue({ data: { session: { user: { id: 'guest' } } }, error: null });
    render(<AuthCallbackPageClient />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/student'), { timeout: 4000 });
    expect(exchange).toHaveBeenCalledWith('abc');
  });

  it('returns them to the student page, which explains it, when that Google account already exists', async () => {
    query = 'error=server_error&error_code=identity_already_exists&error_description=Identity+is+already+linked+to+another+user';
    render(<AuthCallbackPageClient />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/student'));
    expect(sessionStorage.getItem('lc_class_save')).toBe('exists:guest');
  });

  it.each([
    ['they pressed Cancel at Google', 'error=access_denied&error_description=The+user+denied'],
    ['Google answered with an error', 'error=server_error&error_description=Something'],
  ])('when %s, keeps the guest and lets them try again from the student page', async (_, q) => {
    query = q;
    render(<AuthCallbackPageClient />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/student'));
    expect(sessionStorage.getItem('lc_class_save')).toBe('failed:guest');
  });

  it('does not take the guest session for success when the code is refused', async () => {
    query = 'code=abc&next=%2Fen%2Fprofile';
    exchange.mockResolvedValue({ data: { session: null }, error: { message: 'bad code', code: 'validation_failed' } });
    render(<AuthCallbackPageClient />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/en/student'), { timeout: 4000 });
    expect(sessionStorage.getItem('lc_class_save')).toBe('failed:guest');
  });
});
