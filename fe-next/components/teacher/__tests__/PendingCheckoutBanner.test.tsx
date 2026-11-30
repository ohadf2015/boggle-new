import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PendingCheckoutBanner } from '../PendingCheckoutBanner';
import { trackGrowthEvent } from '@/utils/growthTracking';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string) => k,
    language: 'he',
  }),
}));

vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

type BannerProps = {
  studentCount?: number;
  mode?: 'trial' | 'paid' | null;
  trialUsed?: boolean;
  accessTrialEnded?: boolean;
  startedAt?: string | null;
  abandonReason?: string | null;
};

const props = vi.hoisted(() => ({
  current: {} as BannerProps,
}));

describe('PendingCheckoutBanner', () => {
  const originalLocation = window.location;
  const assignMock = vi.fn();

  beforeEach(() => {
    window.sessionStorage.clear();
    assignMock.mockReset();
    props.current = {};
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, assign: assignMock, search: '' },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    vi.restoreAllMocks();
  });

  // The iap_viewed impression lives in PageClient's banner effect (single
  // source for every dashboard banner) — this component must not self-track.
  it('renders the resume copy and CTA', () => {
    render(<PendingCheckoutBanner {...props.current} />);
    expect(screen.getByTestId('pending-checkout-banner')).toBeInTheDocument();
    expect(screen.getByText('teacher.subscription.pendingCheckoutTitle')).toBeInTheDocument();
    expect(screen.getByText('teacher.subscription.pendingCheckoutBody')).toBeInTheDocument();
    expect(screen.getByTestId('pending-checkout-cta')).toHaveTextContent(
      'teacher.subscription.pendingCheckoutCta',
    );
  });

  it('POSTs /api/subscription/checkout with locale and calls window.location.assign(url)', async () => {
    let resolveFetch!: (res: Response) => void;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    render(<PendingCheckoutBanner {...props.current} />);
    const button = screen.getByTestId('pending-checkout-cta');
    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledWith('/api/subscription/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: 'he' }),
    });

    resolveFetch({
      ok: true,
      json: async () => ({ url: 'https://polar.sh/checkout/resume-1' }),
    } as Response);

    await waitFor(() => {
      expect(assignMock).toHaveBeenCalledWith('https://polar.sh/checkout/resume-1');
    });
  });

  it('sends trial: true when the pending checkout was a trial and the teacher is still eligible', async () => {
    props.current = { mode: 'trial', studentCount: 26 };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://polar.sh/checkout/trial-resume' }),
    } as Response);

    render(<PendingCheckoutBanner {...props.current} />);
    expect(screen.getByText('teacher.subscription.pendingCheckoutTrialTitle')).toBeInTheDocument();
    expect(screen.getByText('teacher.subscription.pendingCheckoutTrialBody')).toBeInTheDocument();
    expect(screen.getByTestId('pending-checkout-class-line')).toHaveTextContent(
      'teacher.subscription.pendingCheckoutClassLine',
    );
    fireEvent.click(screen.getByTestId('pending-checkout-cta'));

    expect(fetchSpy).toHaveBeenCalledWith('/api/subscription/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: 'he', trial: true }),
    });
    expect(trackGrowthEvent).toHaveBeenCalledWith('pending_checkout_clicked', {
      mode: 'trial',
      placement: 'dashboard_pending_checkout',
    });
  });

  it('does not send trial when the teacher already used one', async () => {
    props.current = { mode: 'trial', trialUsed: true };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://polar.sh/checkout/paid-after-trial' }),
    } as Response);
    render(<PendingCheckoutBanner {...props.current} />);
    expect(screen.getByText('teacher.subscription.pendingCheckoutTitle')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('pending-checkout-cta'));
    expect(fetchSpy).toHaveBeenCalledWith('/api/subscription/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: 'he' }),
    });
  });

  it('on an unpaid return, school-pays stores the reason and opens the quote page', async () => {
    props.current = { mode: 'trial', startedAt: new Date().toISOString() };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, recorded: true }),
    } as Response);
    render(<PendingCheckoutBanner {...props.current} />);
    expect(screen.getByTestId('checkout-abandon-prompt')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('checkout-abandon-school_pays'));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/subscription/checkout-signal',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            event: 'checkout_abandon_reason',
            reason: 'school_pays',
            mode: 'trial',
            placement: 'dashboard_pending_checkout',
          }),
        }),
      );
    });
    expect(assignMock).toHaveBeenCalledWith('/he/education/for-schools');
    await waitFor(() => {
      expect(trackGrowthEvent).toHaveBeenCalledWith('checkout_returned_unpaid', {
        mode: 'trial',
        placement: 'dashboard_pending_checkout',
      });
    });
  });

  it('does not send trial when the pending checkout was paid', async () => {
    props.current = { mode: 'paid' };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://polar.sh/checkout/paid-resume' }),
    } as Response);

    render(<PendingCheckoutBanner {...props.current} />);
    expect(screen.getByText('teacher.subscription.pendingCheckoutTitle')).toBeInTheDocument();
    expect(screen.queryByText('teacher.subscription.pendingCheckoutTrialTitle')).toBeNull();
    fireEvent.click(screen.getByTestId('pending-checkout-cta'));

    expect(fetchSpy).toHaveBeenCalledWith('/api/subscription/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: 'he' }),
    });
  });

  it('keeps the banner usable when the POST fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network fail'));
    render(<PendingCheckoutBanner {...props.current} />);
    const button = screen.getByTestId('pending-checkout-cta');
    fireEvent.click(button);
    await waitFor(() => {
      expect(button).not.toBeDisabled();
    });
    expect(assignMock).not.toHaveBeenCalled();
  });
});
