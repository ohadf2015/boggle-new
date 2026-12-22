// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BILLING_BANNERS, beaconBillingBanner, isBillingBanner } from '../capWallBeacon';
import { trackClassLinkClicked, trackClassLinkShown } from '../classLinkTelemetry';
import { trackGrowthEvent } from '@/utils/growthTracking';

vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

let sent: Array<{ url: string; body: Promise<Record<string, unknown>> }> = [];
const bodies = () => Promise.all(sent.map(async (s) => ({ url: s.url, ...(await s.body) })));

beforeEach(() => {
  sent = [];
  vi.mocked(trackGrowthEvent).mockClear();
  Object.defineProperty(navigator, 'sendBeacon', {
    configurable: true,
    writable: true,
    value: vi.fn((url: string, blob: Blob) => {
      sent.push({ url, body: new Response(blob).text().then((t) => JSON.parse(t)) });
      return true;
    }),
  });
});

afterEach(() => vi.restoreAllMocks());

describe('beaconBillingBanner payload', () => {
  it('sends trial_eligible and trial_sent with the banner', async () => {
    beaconBillingBanner({ banner: 'winback', action: 'shown', trialEligible: true, trialSent: true, locale: 'he' });
    beaconBillingBanner({ banner: 'reactivate', action: 'clicked', trialEligible: false, trialSent: false });
    expect(await bodies()).toEqual([
      { url: '/api/education/teacher/upgrade-event', event: 'billing_banner_shown', banner: 'winback', placement: 'dashboard_winback', trial_eligible: true, trial_sent: true, locale: 'he' },
      { url: '/api/education/teacher/upgrade-event', event: 'billing_banner_clicked', banner: 'reactivate', placement: 'dashboard_reactivate', trial_eligible: false, trial_sent: false },
    ]);
  });

  it('knows every dashboard billing banner, including the selectTeacherBanner states', () => {
    for (const b of ['pending_checkout', 'winback', 'trial', 'reactivate', 'trialExpired', 'trialEnding', 'trialReminder', 'trialing', 'trialExpiring', 'chargeSoon', 'trialCanceled', 'paymentFailed']) {
      expect(isBillingBanner(b)).toBe(true);
    }
    expect(BILLING_BANNERS).toHaveLength(12);
    expect(isBillingBanner('made_up')).toBe(false);
    expect(isBillingBanner(null)).toBe(false);
  });
});

describe('class-link nudge consent-free beacon', () => {
  it('mirrors the client shown and clicked events with the class and the screen', async () => {
    trackClassLinkShown({ classroomId: 'c1', source: 'teacher_home' });
    trackClassLinkClicked({ classroomId: 'c1', source: 'teacher_home' });
    expect(vi.mocked(trackGrowthEvent).mock.calls.map(([e]) => e)).toEqual(['class_link_nudge_shown', 'class_link_send_clicked']);
    expect(await bodies()).toEqual([
      { url: '/api/education/teacher/upgrade-event', event: 'class_link_nudge_shown', placement: 'class_link_teacher_home', classroom_id: 'c1', source: 'teacher_home' },
      { url: '/api/education/teacher/upgrade-event', event: 'class_link_send_clicked', placement: 'class_link_teacher_home', classroom_id: 'c1', source: 'teacher_home' },
    ]);
  });
});
