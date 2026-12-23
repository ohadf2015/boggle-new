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
  default: (p: { isOpen: boolean; notice?: string; audience?: string; preferCode?: boolean; initialEmail?: string }) =>
    p.isOpen ? <div data-testid="auth-modal" data-audience={p.audience} data-code={String(!!p.preferCode)} data-email={p.initialEmail}>{p.notice}</div> : null,
}));

import { AuthLinkRecovery, linkFailureNoticeKey } from '../AuthLinkRecovery';
import { recallSignInEmail, rememberSignInEmail } from '@/lib/auth/emailLinkMemory';

describe('AuthLinkRecovery', () => {
  beforeEach(() => {
    trackGrowthEvent.mockClear();
    localStorage.clear();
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

  it.each(['code_exchange_error', 'token_hash_error', 'link_reloaded'])('a failed email link (%s) lands on the code step', async (reason) => {
    query = `auth_error=true&reason=${reason}`;
    render(<AuthLinkRecovery />);
    expect(await screen.findByTestId('auth-modal')).toHaveAttribute('data-code', 'true');
  });

  it('fills in the address the link was sent to, so a new code is one tap away', async () => {
    rememberSignInEmail('t@lexiclash.test');
    query = 'auth_error=true&reason=otp_expired';
    render(<AuthLinkRecovery />);
    expect(await screen.findByTestId('auth-modal')).toHaveAttribute('data-email', 't@lexiclash.test');
  });

  it('forgets the address after an hour, and as soon as someone is signed in', () => {
    rememberSignInEmail('t@lexiclash.test');
    expect(recallSignInEmail(Date.now() + 61 * 60 * 1000)).toBe('');
    rememberSignInEmail('t@lexiclash.test');
    query = '';
    auth.isAuthenticated = true;
    render(<AuthLinkRecovery />);
    expect(recallSignInEmail()).toBe('');
  });

  it('clears an old address on the next visit, without waiting for a failed link', () => {
    localStorage.setItem('lexi_sign_in_email', JSON.stringify({ email: 't@lexiclash.test', at: Date.now() - 2 * 60 * 60 * 1000 }));
    query = '';
    render(<AuthLinkRecovery />);
    expect(localStorage.getItem('lexi_sign_in_email')).toBeNull();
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
