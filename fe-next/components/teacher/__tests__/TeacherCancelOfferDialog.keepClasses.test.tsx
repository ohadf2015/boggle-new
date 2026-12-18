import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TeacherCancelOfferDialog } from '../TeacherCancelOfferDialog';
import { TeacherProManageLink } from '../TeacherProManageLink';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, p?: Record<string, string | number>) => (p ? k + ':' + Object.values(p).join(',') : k),
    language: 'en',
  }),
}));
const capture = vi.hoisted(() => vi.fn());
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture } }));
vi.mock('@/lib/education/proFunnelTelemetry', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackTrialCancelOfferAccepted: (...a: unknown[]) => capture('trial_cancel_offer_accepted', ...a),
  trackTrialCancelOfferDismissed: (...a: unknown[]) => capture('trial_cancel_offer_dismissed', ...a),
}));
const growth = vi.hoisted(() => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/utils/growthTracking', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackGrowthEvent: (...a: unknown[]) => growth.trackGrowthEvent(...a),
}));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const PORTAL = 'https://polar.sh/lexiclash/portal?customer_session_token=x';

beforeEach(() => {
  capture.mockReset();
  growth.trackGrowthEvent.mockClear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('TeacherCancelOfferDialog: two ways to keep classes and lists', () => {
  it('shows Keep Teacher Pro ($9/mo) and Get a school quote, next to the existing pause and discount offers', () => {
    render(<TeacherCancelOfferDialog status="trialing" manageHref={PORTAL} external onClose={vi.fn()} />);
    const block = screen.getByTestId('cancel-offer-keep-classes');
    expect(block).toHaveTextContent('Two ways to keep your classes and lists');
    expect(screen.getByTestId('cancel-offer-keep-pro')).toHaveTextContent('Keep Teacher Pro ($9/mo)');
    const link = screen.getByTestId('cancel_step_school_quote-school-quote-link');
    expect(link).toHaveTextContent('Get a school quote');
    expect(link).toHaveAttribute('href', '/en/education/for-schools?source=cancel_step_school_quote');
    expect(screen.getByTestId('cancel-offer-pause')).toBeInTheDocument();
    expect(screen.getByTestId('cancel-offer-discount')).toBeInTheDocument();
  });

  it('Keep Teacher Pro closes with kept, starts no checkout or retention POST, and does not continue to cancel', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, json: async () => ({}) } as Response);
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const onClose = vi.fn();
    render(<TeacherCancelOfferDialog status="trialing" manageHref={PORTAL} external onClose={onClose} />);
    fireEvent.click(screen.getByTestId('cancel-offer-keep-pro'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith('kept');
    const urls = fetchSpy.mock.calls.map(([u]) => String(u));
    expect(urls.filter((u) => /checkout|retention-offer|subscription\/(?!)/.test(u) && !u.includes('pro-funnel-beacon'))).toEqual([]);
    expect(urls.every((u) => u.includes('beacon') || u.includes('impression'))).toBe(true);
    expect(open).not.toHaveBeenCalled();
    expect(capture).toHaveBeenCalledWith('trial_cancel_offer_accepted', { offer: 'keep_pro', status: 'trialing' });
    expect(capture).not.toHaveBeenCalledWith('trial_cancel_offer_dismissed', expect.anything());
  });

  it('the school quote click is tracked and does not dismiss into cancellation', () => {
    const onClose = vi.fn();
    render(<TeacherCancelOfferDialog status="active" manageHref={PORTAL} external onClose={onClose} />);
    const link = screen.getByTestId('cancel_step_school_quote-school-quote-link');
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(growth.trackGrowthEvent).toHaveBeenCalledWith('landing_cta_clicked', {
      cta: 'district_upsell',
      source: 'cancel_step_school_quote',
      locale: 'en',
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalledWith('trial_cancel_offer_dismissed', expect.anything());
  });

  it('through the Manage link: Keep Teacher Pro only closes the dialog, never opens the Polar portal', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(
      <TeacherProManageLink portalUrl={PORTAL} testId="manage" status="trialing">
        Manage or cancel
      </TeacherProManageLink>,
    );
    fireEvent.click(screen.getByTestId('manage'));
    expect(screen.getByTestId('cancel-offer-dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('cancel-offer-keep-pro'));
    expect(screen.queryByTestId('cancel-offer-dialog')).toBeNull();
    expect(open).not.toHaveBeenCalled();
  });

  it('through the Manage link with no portal: Keep Teacher Pro does not navigate to the plan page', () => {
    const assign = vi.fn();
    const original = window.location;
    Object.defineProperty(window, 'location', { value: { assign }, configurable: true });
    try {
      render(
        <TeacherProManageLink portalUrl={null} testId="manage" status="active">
          Manage or cancel
        </TeacherProManageLink>,
      );
      fireEvent.click(screen.getByTestId('manage'));
      fireEvent.click(screen.getByTestId('cancel-offer-keep-pro'));
      expect(screen.queryByTestId('cancel-offer-dialog')).toBeNull();
      expect(assign).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(window, 'location', { value: original, configurable: true });
    }
  });
});
