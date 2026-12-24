import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ pro: {} as Record<string, unknown>, user: { id: 'u1' } as null | { id: string }, fetch: vi.fn() }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => h.pro }));
vi.mock('@/hooks/useCheckoutBlockedInApp', () => ({ useCheckoutBlockedInApp: () => false }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: h.user, loading: false }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/components/education/shell/EducationShell', () => ({ EducationShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import TeacherTrialPageClient from '../PageClient';

const trial = {
  hasPro: true, source: 'polar', status: 'trialing', cancelAtPeriodEnd: false, cancelReason: null, loading: false,
  trialExpires: '2026-12-31T12:00:00Z', periodEnd: '2026-12-31T12:00:00Z', refresh: vi.fn(async () => undefined),
};
const click = async (id: string) => act(async () => { fireEvent.click(screen.getByTestId(id)); });

describe('/teacher/trial: where the day-before email lands', () => {
  beforeEach(() => {
    h.pro = { ...trial };
    h.user = { id: 'u1' };
    h.fetch.mockReset().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', h.fetch);
  });

  it('shows the date, the amount and the cancel button at once', () => {
    render(<TeacherTrialPageClient />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your free days end on December 31');
    expect(screen.getByTestId('trial-charge-amount')).toHaveTextContent('$9');
    expect(screen.getByTestId('trial-page-cancel')).toHaveTextContent('Cancel and pay nothing');
  });

  it('cancels in one tap with no question first, then asks why', async () => {
    render(<TeacherTrialPageClient />);
    await click('trial-page-cancel');
    expect(h.fetch).toHaveBeenCalledWith('/api/subscription/cancel', expect.objectContaining({ method: 'POST' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cancelled. You will not be charged.');
    expect(screen.getByTestId('trial-charge-amount')).toHaveTextContent('$0');
    expect(screen.getByTestId('cancel-reason-row')).toBeInTheDocument();
    expect(screen.getByTestId('teacher-pro-resume-cta')).toBeInTheDocument();
  });

  it('never says cancelled when it failed', async () => {
    h.fetch.mockResolvedValue({ ok: false, status: 502 });
    render(<TeacherTrialPageClient />);
    await click('trial-page-cancel');
    expect(screen.getByRole('alert')).toHaveTextContent('That did not work. Please try again.');
    expect(screen.getByTestId('trial-page')).toHaveAttribute('data-state', 'trial');
  });

  it('takes written feedback whether or not they cancel', async () => {
    render(<TeacherTrialPageClient />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'More Spanish lists' } });
    await act(async () => { fireEvent.submit(screen.getByTestId('trial-feedback')); });
    expect(h.fetch).toHaveBeenCalledWith('/api/subscription/trial-feedback', expect.objectContaining({ body: JSON.stringify({ text: 'More Spanish lists' }) }));
    expect(screen.getByTestId('trial-feedback-sent')).toBeInTheDocument();
  });

  it('asks a signed-out teacher to sign in, and tells one with no plan that no charge is coming', () => {
    h.user = null;
    const { unmount } = render(<TeacherTrialPageClient />);
    expect(screen.getByTestId('trial-page-signin')).toBeInTheDocument();
    unmount();
    h.user = { id: 'u1' };
    h.pro = { ...trial, hasPro: false };
    render(<TeacherTrialPageClient />);
    expect(screen.getByTestId('trial-page-none')).toBeInTheDocument();
  });
});
