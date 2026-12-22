import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p ? `${k}:${Object.values(p).join(',')}` : k), language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 't1' }, isAdmin: false }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
vi.mock('react-hot-toast', () => ({ default: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

const beacon = vi.hoisted(() => vi.fn());
vi.mock('@/lib/education/capWallBeacon', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  beaconBillingBanner: beacon,
}));

const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  known: true,
  trialUsed: false,
  accessTrialExpires: null as string | null,
  accessTrialEnded: false,
  accessTrialWaiting: false,
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));

import { TeacherWinbackBanner } from '../TeacherWinbackBanner';
import { PendingCheckoutBanner } from '../PendingCheckoutBanner';
import { TeacherProTrialEndedBanner } from '../TeacherProTrialEndedBanner';
import { TeacherProTrialLifecycleBanner } from '../TeacherProTrialLifecycleBanner';
import { TeacherProTrialExpiringBanner } from '../TeacherProTrialExpiringBanner';
import { TeacherProTrialChargeSoonBanner } from '../TeacherProTrialChargeSoonBanner';
import { TeacherProTrialCanceledBanner } from '../TeacherProTrialCanceledBanner';
import { PaymentFailedBanner } from '../PaymentFailedBanner';
import { TeacherTrialEndingCard } from '../TeacherTrialEndingCard';
import { TeacherTrialReminderBanner } from '@/components/education/TeacherTrialReminderBanner';
import { teacherTrialStatus } from '@/lib/education/trial';

const DAY = 86_400_000;
const inDays = (d: number) => new Date(Date.now() + d * DAY - 60_000).toISOString();
const calls = () => beacon.mock.calls.map(([a]) => a as Record<string, unknown>);
const last = () => calls()[calls().length - 1];

beforeEach(() => {
  beacon.mockReset();
  Object.assign(pro, {
    hasPro: false, loading: false, known: true, trialUsed: false,
    accessTrialExpires: null, accessTrialEnded: false, accessTrialWaiting: false,
  });
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({}) })));
});

afterEach(() => vi.unstubAllGlobals());

describe('billing banner beacons carry the banner and its real trial flags', () => {
  it('winback: shown and clicked, trial eligible and trial sent', () => {
    render(<TeacherWinbackBanner approved onDismiss={vi.fn()} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'winback', action: 'shown', trialEligible: true, trialSent: true })]);
    fireEvent.click(screen.getByTestId('teacher-winback-cta'));
    expect(last()).toMatchObject({ banner: 'winback', action: 'clicked', trialEligible: true, trialSent: true });
  });

  it('pending checkout in trial mode: trial sent', () => {
    render(<PendingCheckoutBanner mode="trial" trialUsed={false} accessTrialEnded={false} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'pending_checkout', action: 'shown', trialEligible: true, trialSent: true })]);
    fireEvent.click(screen.getByTestId('pending-checkout-cta'));
    expect(last()).toMatchObject({ banner: 'pending_checkout', action: 'clicked', trialEligible: true, trialSent: true });
  });

  it('pending checkout in paid mode for a teacher who never tried: eligible, not sent', () => {
    render(<PendingCheckoutBanner mode="paid" trialUsed={false} accessTrialEnded={false} />);
    expect(last()).toMatchObject({ banner: 'pending_checkout', action: 'shown', trialEligible: true, trialSent: false });
  });

  it('pending checkout after the trial was used: not eligible, not sent', () => {
    render(<PendingCheckoutBanner mode="trial" trialUsed accessTrialEnded={false} />);
    expect(last()).toMatchObject({ banner: 'pending_checkout', action: 'shown', trialEligible: false, trialSent: false });
  });

  it('trial reminder: trial eligible and trial sent', () => {
    const trial = teacherTrialStatus(inDays(2), Date.now());
    render(<TeacherTrialReminderBanner trial={trial} onDismiss={vi.fn()} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trial', action: 'shown', trialEligible: true, trialSent: true })]);
    fireEvent.click(screen.getByTestId('teacher-trial-reminder-cta'));
    expect(last()).toMatchObject({ banner: 'trial', action: 'clicked', trialEligible: true, trialSent: true });
  });

  it('reactivate: shown and clicked, paid only', () => {
    render(<TeacherProTrialEndedBanner onDismiss={vi.fn()} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'reactivate', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-pro-trial-ended-cta'));
    expect(last()).toMatchObject({ banner: 'reactivate', action: 'clicked', trialEligible: false, trialSent: false });
  });

  it('trialing: shown and clicked on the upgrade link', () => {
    render(<TeacherProTrialLifecycleBanner trialExpires={inDays(8)} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trialing', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-pro-trial-lifecycle-upgrade-cta'));
    expect(last()).toMatchObject({ banner: 'trialing', action: 'clicked' });
  });

  it('trialExpiring: shown and clicked on the upgrade link', () => {
    render(<TeacherProTrialExpiringBanner trialExpires={inDays(3)} onDismiss={vi.fn()} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trialExpiring', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-pro-trial-expiring-upgrade-cta'));
    expect(last()).toMatchObject({ banner: 'trialExpiring', action: 'clicked' });
  });

  it('chargeSoon: shown and clicked on the manage link', () => {
    render(<TeacherProTrialChargeSoonBanner chargeAt={inDays(1)} portalUrl={null} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'chargeSoon', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-pro-trial-charge-soon-cta'));
    expect(last()).toMatchObject({ banner: 'chargeSoon', action: 'clicked' });
  });

  it('trialCanceled: shown and clicked on resume', () => {
    render(<TeacherProTrialCanceledBanner endsAt={inDays(5)} onResumed={vi.fn()} />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trialCanceled', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-pro-resume-cta'));
    expect(last()).toMatchObject({ banner: 'trialCanceled', action: 'clicked' });
  });

  it('paymentFailed: shown and clicked on the update-card link', () => {
    render(<PaymentFailedBanner portalUrl="https://polar.sh/portal/abc" stillPro />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'paymentFailed', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('payment-failed-cta'));
    expect(last()).toMatchObject({ banner: 'paymentFailed', action: 'clicked' });
  });

  it('trial ending card, live access trial: banner trialEnding, trial sent', () => {
    const ends = inDays(6);
    pro.accessTrialExpires = ends;
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(ends, Date.now())} banner="trialEnding" />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trialEnding', action: 'shown', trialEligible: true, trialSent: true })]);
    fireEvent.click(screen.getByTestId('teacher-trial-ending-cta'));
    expect(last()).toMatchObject({ banner: 'trialEnding', action: 'clicked', trialEligible: true, trialSent: true });
  });

  it('trial ending card, last days: keeps the trialReminder name it was mounted with', () => {
    const ends = inDays(2);
    pro.accessTrialExpires = ends;
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(ends, Date.now())} banner="trialReminder" />);
    expect(last()).toMatchObject({ banner: 'trialReminder', action: 'shown', trialSent: true });
  });

  it('trial ending card, ended access trial: banner trialExpired, paid only', () => {
    pro.accessTrialEnded = true;
    pro.accessTrialExpires = new Date(Date.now() - 60_000).toISOString();
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(pro.accessTrialExpires, Date.now())} banner="trialExpired" />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trialExpired', action: 'shown', trialEligible: false, trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-trial-ending-cta'));
    expect(last()).toMatchObject({ banner: 'trialExpired', action: 'clicked', trialSent: false });
  });

  it('trial ending card while waiting for the first class game: shown, but its button is not a trial ask', () => {
    pro.accessTrialWaiting = true;
    const ends = inDays(5);
    pro.accessTrialExpires = ends;
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(ends, Date.now())} banner="trialEnding" />);
    expect(calls()).toEqual([expect.objectContaining({ banner: 'trialEnding', action: 'shown', trialSent: false })]);
    fireEvent.click(screen.getByTestId('teacher-trial-ending-cta'));
    expect(calls()).toHaveLength(1);
  });

  it('trial ending card hidden for Pro teachers sends nothing', () => {
    pro.hasPro = true;
    pro.accessTrialExpires = inDays(5);
    render(<TeacherTrialEndingCard banner="trialEnding" />);
    expect(calls()).toHaveLength(0);
  });
});
