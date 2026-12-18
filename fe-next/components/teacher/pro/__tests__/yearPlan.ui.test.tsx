import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}|${Object.values(p).join('|')}` : k), language: 'sv' }),
}));
vi.mock('@/lib/education/proFunnelTelemetry', () => ({ trackEduProUpgradeClicked: vi.fn(), trackTeacherProUpgradeClick: vi.fn(), trackPrincipalShareClicked: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import { UpgradePlanCards } from '../UpgradePlanCards';
import { PreCheckoutExplainer } from '../PreCheckoutExplainer';
import { AskSchoolPanel } from '../AskSchoolPanel';
import { SchoolPayCard } from '../SchoolPayCard';
import { proPlanStatusLine } from '../proPlanStatus';

const cards = (extra: { onYear?: () => void; showTrial?: boolean }) =>
  render(<UpgradePlanCards viewer="free" freeFeatures={[]} proFeatures={[]} showTrial={false} pending={null} onTrial={vi.fn()} onBuy={vi.fn()} onSchool={vi.fn()} {...extra} />);
const fetchMock = vi.fn();
beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal('fetch', fetchMock); });
afterEach(() => vi.unstubAllGlobals());

describe('the one-time year on the plan card', () => {
  it('is absent until it is on sale', () => {
    cards({});
    expect(screen.queryByTestId('pricing-year-cta')).toBeNull();
  });

  it('is offered with its real price and saving', () => {
    const onYear = vi.fn();
    cards({ onYear });
    expect(screen.getByTestId('pricing-year-cta')).toHaveTextContent('$59');
    expect(screen.getByText('eg2Pro.year.note|45')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('pricing-year-cta'));
    expect(onYear).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('pricing-paid-cta')).toBeInTheDocument();
  });

  it('keeps two choices, not three, while a trial is offered', () => {
    cards({ onYear: vi.fn(), showTrial: true });
    expect(screen.getByTestId('pricing-trial-cta')).toBeInTheDocument();
    expect(screen.queryByTestId('pricing-paid-cta')).toBeNull();
  });
});

it('the confirm step for a year never promises "cancel any time"', () => {
  render(<PreCheckoutExplainer mode="year" pending={false} onConfirm={vi.fn()} onBack={vi.fn()} />);
  expect(screen.getByTestId('pre-checkout-price-line')).toHaveTextContent('eg2Pro.year.preLine|$59');
  expect(screen.getByText('eg2Pro.year.noRenew')).toBeInTheDocument();
  expect(screen.queryByText('teacher.subscription.trustCancel')).toBeNull();
});

it('a paid year is described as paid, not as a gift', () => {
  const t = (k: string) => k;
  const base = { t, language: 'en', nowMs: 0, source: 'admin_grant', periodEnd: '2027-12-18T00:00:00Z' };
  expect(proPlanStatusLine({ ...base, paidYear: true })).toBe('eg2Pro.year.status');
  expect(proPlanStatusLine(base)).toBe('eduPlans.manage.gifted');
});

describe('my school pays', () => {
  const mailBody = () => new URL(screen.getByRole('link', { name: /eg2Pro\.ask\.email/ }).getAttribute('href')!).searchParams.get('body')!;

  it('puts the pay link in the request once there is a token', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ token: 'tok.sig' }) });
    render(<AskSchoolPanel requesterName="Ms Rivera" origin="https://www.lexiclash.live" yearAvailable />);
    await waitFor(() => expect(mailBody()).toContain('pay=tok.sig'));
    expect(mailBody()).toContain('$59');
  });

  it('falls back to the quote request when the token cannot be read', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    render(<AskSchoolPanel requesterName="Ms Rivera" origin="https://www.lexiclash.live" yearAvailable />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(mailBody()).toContain('eg2Pro.ask.body');
  });

  it.each([[400, 'errLink'], [409, 'errHasPro'], [500, 'errGeneric']])('explains a %s from the payment route', async (status, key) => {
    fetchMock.mockResolvedValue({ ok: false, status });
    render(<SchoolPayCard requester="Ms Rivera" token="t" paid={false} />);
    fireEvent.click(screen.getByTestId('school-pay-cta'));
    expect(await screen.findByTestId('school-pay-error')).toHaveTextContent(`eg2Pro.year.${key}`);
    expect(screen.getByTestId('school-pay-cta')).toBeEnabled();
  });

  it('thanks the payer instead of asking again', () => {
    render(<SchoolPayCard requester="" token="" paid />);
    expect(screen.getByTestId('school-pay-done')).toBeInTheDocument();
    expect(screen.queryByTestId('school-pay-cta')).toBeNull();
  });
});
