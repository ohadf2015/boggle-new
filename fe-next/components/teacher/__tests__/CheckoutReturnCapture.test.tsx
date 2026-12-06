import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';

const trackEduProCheckoutReturnLanded = vi.fn();
vi.mock('@/lib/education/proFunnelTelemetry', () => ({
  trackEduProCheckoutReturnLanded: () => trackEduProCheckoutReturnLanded(),
  checkoutReturnBeaconPromise: () => null,
  claimCheckoutReturn: async () => undefined,
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => authState,
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/en/teacher',
}));

let proState: { hasPro: boolean; loading: boolean; refresh: ReturnType<typeof vi.fn>; status?: string };
let authState: { user: { id: string } | null; loading: boolean };
vi.mock('@/hooks/useTeacherPro', () => ({
  useTeacherPro: () => proState,
}));

import { CheckoutReturnCapture } from '../CheckoutReturnCapture';

describe('<CheckoutReturnCapture>', () => {
  beforeEach(() => {
    trackEduProCheckoutReturnLanded.mockReset();
    replace.mockReset();
    sessionStorage.clear();
    localStorage.clear();
    window.history.pushState({}, '', '/en/teacher');
    proState = { hasPro: false, loading: false, refresh: vi.fn().mockResolvedValue(undefined) };
    authState = { user: { id: 'teacher-1' }, loading: false };
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('records the return and shows activating before any grant is visible', () => {
    window.history.pushState({}, '', '/en/teacher?checkout=success');
    render(<CheckoutReturnCapture />);
    expect(trackEduProCheckoutReturnLanded).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('checkout-return-status')).toHaveAttribute('data-phase', 'activating');
    expect(sessionStorage.getItem('lexi_edu_checkout_return_intent')).toBeTruthy();
  });

  it('removes the Polar customer_session_token from the address bar after recording the return, keeping the checkout id', () => {
    const id = '52e32342-5f87-49e6-ac1c-7c636b5192ff';
    window.history.pushState({}, '', `/en/teacher?checkout=success&checkout_id=${id}&customer_session_token=polar_cst_secret`);
    let hrefAtTrack = '';
    trackEduProCheckoutReturnLanded.mockImplementation(() => { hrefAtTrack = window.location.href; });
    render(<CheckoutReturnCapture />);
    expect(hrefAtTrack).toContain('checkout_id=' + id);
    expect(window.location.search).toBe(`?checkout=success&checkout_id=${id}`);
    expect(window.location.href).not.toContain('polar_cst_');
  });

  it('does not record a normal teacher visit', () => {
    render(<CheckoutReturnCapture />);
    expect(trackEduProCheckoutReturnLanded).not.toHaveBeenCalled();
    expect(screen.queryByTestId('checkout-return-status')).not.toBeInTheDocument();
  });

  it('shows success when the server grant is already visible, without a second track on intent replay', () => {
    sessionStorage.setItem('lexi_edu_checkout_return_intent', String(Date.now()));
    proState = { ...proState, hasPro: true };
    render(<CheckoutReturnCapture />);
    expect(trackEduProCheckoutReturnLanded).not.toHaveBeenCalled();
    expect(screen.getByTestId('checkout-return-status')).toHaveAttribute('data-phase', 'success');
  });

  it('shows failure after the poll budget and retries without granting', () => {
    vi.useFakeTimers();
    window.history.pushState({}, '', '/en/teacher/upgrade?checkout=success');
    render(<CheckoutReturnCapture />);
    act(() => { vi.advanceTimersByTime(2_000 * 8); });
    expect(screen.getByTestId('checkout-return-status')).toHaveAttribute('data-phase', 'failure');
    expect(proState.refresh).toHaveBeenCalled();
    act(() => { screen.getByTestId('checkout-return-retry').click(); });
    expect(proState.refresh).toHaveBeenCalled();
    expect(screen.getByTestId('checkout-return-status')).toHaveAttribute('data-phase', 'activating');
  });

  it('asks a signed-out teacher to sign in and does not treat them as a failed grant', () => {
    authState = { user: null, loading: false };
    window.history.pushState({}, '', '/en/teacher?checkout=success&checkout_id=52e32342-5f87-49e6-ac1c-7c636b5192ff');
    render(<CheckoutReturnCapture />);
    const banner = screen.getByTestId('checkout-return-status');
    expect(banner).toHaveAttribute('data-phase', 'signin');
    expect(screen.getByTestId('checkout-return-signin')).toBeInTheDocument();
    expect(screen.queryByTestId('checkout-return-retry')).not.toBeInTheDocument();
  });

  const ID = '52e32342-5f87-49e6-ac1c-7c636b5192ff';

  it('Given this checkout was already shown a minute ago, When the teacher comes Back to the success URL, Then nothing re-opens', () => {
    localStorage.setItem(`lexi_edu_checkout_welcomed:${ID}`, String(Date.now() - 60_000));
    window.history.pushState({}, '', `/en/teacher?checkout=success&checkout_id=${ID}`);
    proState = { ...proState, hasPro: true };
    render(<CheckoutReturnCapture />);
    expect(screen.queryByTestId('checkout-return-status')).not.toBeInTheDocument();
    expect(trackEduProCheckoutReturnLanded).not.toHaveBeenCalled();
  });

  it('Given a trial checkout lands, When Pro is visible, Then it says the trial started, not that a payment went through', () => {
    window.history.pushState({}, '', `/en/teacher?checkout=success&checkout_id=${ID}`);
    proState = { ...proState, hasPro: true, status: 'trialing' };
    render(<CheckoutReturnCapture />);
    expect(screen.getByTestId('checkout-return-status')).toHaveTextContent('teacher.checkoutReturn.trialSuccessBody');
  });
});
