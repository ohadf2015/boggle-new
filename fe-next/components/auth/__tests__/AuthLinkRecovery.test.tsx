import React from 'react';
import { render, screen } from '@testing-library/react';

let query = '';
let path = '/en/teacher';
const auth = { isAuthenticated: false, loading: false };
const trackGrowthEvent = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(query),
  usePathname: () => path,
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => trackGrowthEvent(...a) }));
vi.mock('@/components/auth/AuthModal', () => ({
  default: (p: { isOpen: boolean; notice?: string; audience?: string; preferCode?: boolean }) =>
    p.isOpen ? <div data-testid="auth-modal" data-audience={p.audience} data-code={String(!!p.preferCode)}>{p.notice}</div> : null,
}));

import { AuthLinkRecovery, linkFailureNoticeKey } from '../AuthLinkRecovery';

describe('AuthLinkRecovery', () => {
  beforeEach(() => {
    trackGrowthEvent.mockClear();
    auth.isAuthenticated = false;
    auth.loading = false;
    path = '/en/teacher';
  });

  it('a teacher whose sign-in link failed gets told why and a way to sign in again', async () => {
    query = 'auth_error=true&reason=otp_expired';
    render(<AuthLinkRecovery />);
    const modal = await screen.findByTestId('auth-modal');
    expect(modal).toHaveTextContent('auth.linkFailed.expired');
    expect(modal).toHaveAttribute('data-audience', 'teacher');
    expect(modal).toHaveAttribute('data-code', 'true');
    expect(trackGrowthEvent).toHaveBeenCalledWith('auth_link_recovery_shown', { reason: 'otp_expired' });
  });

  it('a link opened in another browser lands on the code step, since a code works in any browser', async () => {
    query = 'auth_error=true&reason=code_exchange_error';
    render(<AuthLinkRecovery />);
    expect(await screen.findByTestId('auth-modal')).toHaveAttribute('data-code', 'true');
  });

  it('an unexplained failure keeps the normal sign-in form', async () => {
    query = 'auth_error=true&reason=access_denied';
    render(<AuthLinkRecovery />);
    expect(await screen.findByTestId('auth-modal')).toHaveAttribute('data-code', 'false');
  });

  it('stays quiet without a failed sign-in, or once the user is signed in', () => {
    query = '';
    const { rerender } = render(<AuthLinkRecovery />);
    expect(screen.queryByTestId('auth-modal')).toBeNull();
    query = 'auth_error=true';
    auth.isAuthenticated = true;
    rerender(<AuthLinkRecovery />);
    expect(screen.queryByTestId('auth-modal')).toBeNull();
  });

  it('maps each failure to the copy that explains it', () => {
    expect(linkFailureNoticeKey('otp_expired')).toBe('auth.linkFailed.expired');
    expect(linkFailureNoticeKey('code_exchange_error')).toBe('auth.linkFailed.otherBrowser');
    expect(linkFailureNoticeKey('access_denied')).toBe('auth.linkFailed.generic');
    expect(linkFailureNoticeKey(null)).toBe('auth.linkFailed.generic');
  });
});
