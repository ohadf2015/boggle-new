'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EDU_FOCUS } from '@/components/education/eduNeoStyles';
import { cn } from '@/lib/utils';
import {
  CHECKOUT_ABANDON_REASONS,
  type CheckoutAbandonReason,
} from '@/lib/education/checkoutBounce';
import { useLanguage } from '@/contexts/LanguageContext';
import { isCheckoutBlockedInApp } from '@/lib/education/postTeacherProCheckout';
import {
  isUnpaidCheckoutReturn,
  resumeCheckoutRequestsTrial,
} from '@/lib/education/pendingCheckout';
import { freeStudentCap } from '@/lib/education/teacherPlanGate';
import { attributionBody } from '@/utils/eventContext';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { PRO_BANNER_CTA, ProBanner, ProShine } from './pro/ProBanner';
import { beaconBillingBanner } from '@/lib/education/capWallBeacon';

/** Matches the dashboard impression source in PageClient. */
export const PENDING_CHECKOUT_PLACEMENT = 'dashboard_pending_checkout';
const SIGNAL_PATH = '/api/subscription/checkout-signal';
const UNPAID_RETURN_KEY = 'lexi_checkout_returned_unpaid';

const REASON_KEYS: Record<CheckoutAbandonReason, string> = {
  needed_card: 'teacher.subscription.checkoutAbandonCard',
  price: 'teacher.subscription.checkoutAbandonPrice',
  school_pays: 'teacher.subscription.checkoutAbandonSchool',
  wanted_pro: 'teacher.subscription.checkoutAbandonPro',
  just_looking: 'teacher.subscription.checkoutAbandonLooking',
};

const CHIP = cn(
  'min-h-[36px] rounded-neo-pill border-2 border-neo-black bg-neo-cream px-3 font-neo-body text-xs font-black text-neo-navy shadow-hard-sm transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transition-none',
  EDU_FOCUS,
);

function checkoutSuccessInLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('checkout') === 'success';
}

function signal(body: Record<string, unknown>): void {
  try {
    const payload = JSON.stringify(body);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon(SIGNAL_PATH, blob)) return;
    }
    if (typeof fetch === 'function') {
      void fetch(SIGNAL_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
        credentials: 'same-origin',
      }).catch(() => {});
    }
  } catch {
    /* analytics must never fail the banner */
  }
}

/**
 * Persistent resume banner for a teacher who started Polar checkout in the last
 * 14 days and has not completed it.
 *
 * A trial-mode pending checkout resumes with `{ trial: true }` while the teacher
 * is still trial-eligible. The server still refuses a second trial. Paid pending
 * checkouts stay on the paid body and never inherit a trial.
 *
 * Props come from the dashboard's already-resolved status read. A second
 * useTeacherPro() here would start at "no pending mode" and a fast click would
 * open a paid checkout for a trial the teacher already started.
 */
export function PendingCheckoutBanner({
  studentCount = 0,
  mode: pendingMode = null,
  trialUsed = false,
  accessTrialEnded = false,
  startedAt = null,
  abandonReason = null,
}: {
  studentCount?: number;
  mode?: 'trial' | 'paid' | null;
  trialUsed?: boolean;
  accessTrialEnded?: boolean;
  startedAt?: string | null;
  abandonReason?: string | null;
}) {
  const { t, language } = useLanguage();
  const [pending, setPending] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [reasonPending, setReasonPending] = useState<string | null>(null);
  const answered = picked ?? abandonReason;

  const trial = resumeCheckoutRequestsTrial({
    mode: pendingMode,
    trialUsed,
    accessTrialEnded,
  });
  const mode = trial ? 'trial' : 'paid';
  const unpaidReturn = isUnpaidCheckoutReturn({
    startedAt,
    nowMs: Date.now(),
    checkoutSuccess: checkoutSuccessInLocation(),
    completed: false,
  });

  useEffect(() => {
    if (!unpaidReturn || !startedAt) return;
    const key = `${UNPAID_RETURN_KEY}:${startedAt}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      /* private mode: one send this mount is enough */
    }
    trackGrowthEvent('checkout_returned_unpaid', { mode, placement: PENDING_CHECKOUT_PLACEMENT });
    signal({
      event: 'checkout_returned_unpaid',
      mode,
      placement: PENDING_CHECKOUT_PLACEMENT,
      checkout_success: false,
    });
  }, [unpaidReturn, startedAt, mode]);

  // Resume asks for the trial only when `trial`; a teacher who never used one can still get it.
  const trialEligible = trialUsed !== true && accessTrialEnded !== true;

  useEffect(() => {
    beaconBillingBanner({ banner: 'pending_checkout', action: 'shown', trialEligible, trialSent: trial });
  }, [trialEligible, trial]);

  const handleResume = useCallback(async () => {
    if (pending) return;
    if (isCheckoutBlockedInApp()) {
      toast(t('teacher.subscription.notInApp'));
      return;
    }
    trackGrowthEvent('pending_checkout_clicked', { mode, placement: PENDING_CHECKOUT_PLACEMENT });
    beaconBillingBanner({ banner: 'pending_checkout', action: 'clicked', trialEligible, trialSent: trial, locale: language });
    signal({ event: 'pending_checkout_clicked', mode, placement: PENDING_CHECKOUT_PLACEMENT });
    setPending(true);
    try {
      const response = await fetch('/api/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale: language,
          ...(trial ? { trial: true } : {}),
          ...attributionBody(),
        }),
      });
      if (!response.ok) return;
      const body = (await response.json()) as { url?: unknown } | null;
      if (body && typeof body.url === 'string' && body.url) {
        window.location.assign(body.url);
      }
    } catch {
      /* keep the banner usable on error */
    } finally {
      setPending(false);
    }
  }, [pending, language, t, trial, mode, trialEligible]);

  const pickReason = async (reason: CheckoutAbandonReason) => {
    if (reasonPending || answered) return;
    setReasonPending(reason);
    try {
      const res = await fetch(SIGNAL_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          event: 'checkout_abandon_reason',
          reason,
          mode,
          placement: PENDING_CHECKOUT_PLACEMENT,
        }),
      });
      if (!res.ok) throw new Error(`abandon ${res.status}`);
      const data = (await res.json().catch(() => null)) as { recorded?: unknown; reason?: unknown } | null;
      if (!data || data.recorded !== true) {
        if (typeof data?.reason === 'string') setPicked(data.reason);
        else throw new Error('abandon not stored');
        return;
      }
      setPicked(reason);
      if (reason === 'school_pays') {
        window.location.assign(`/${language}/education/for-schools`);
      }
    } catch {
      toast.error(t('teacher.subscription.cancelReasonError'));
    } finally {
      setReasonPending(null);
    }
  };

  const count = Number.isFinite(studentCount) ? Math.max(0, Math.floor(studentCount)) : 0;
  const classLine =
    trial && count > 0
      ? t('teacher.subscription.pendingCheckoutClassLine', {
          count: String(count),
          limit: String(freeStudentCap()),
        })
      : null;

  return (
    <ProBanner
      testId="pending-checkout-banner"
      proLabel={t('eduShell.nav.pro')}
      title={t(
        trial
          ? 'teacher.subscription.pendingCheckoutTrialTitle'
          : 'teacher.subscription.pendingCheckoutTitle',
      )}
      body={
        <>
          <span>
            {t(
              trial
                ? 'teacher.subscription.pendingCheckoutTrialBody'
                : 'teacher.subscription.pendingCheckoutBody',
            )}
          </span>
          {classLine ? (
            <span data-testid="pending-checkout-class-line" className="mt-1 block">
              {classLine}
            </span>
          ) : null}
          {unpaidReturn ? (
            answered ? (
              <p data-testid="checkout-abandon-thanks" className="mt-2 text-xs font-bold text-edu-ink/70">
                {t('teacher.subscription.checkoutAbandonThanks')}
              </p>
            ) : (
              <div data-testid="checkout-abandon-row" className="mt-3 border-t-2 border-edu-line/15 pt-3">
                <p data-testid="checkout-abandon-prompt" className="text-xs font-black uppercase tracking-wide text-edu-ink/70">
                  {t('teacher.subscription.checkoutAbandonPrompt')}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CHECKOUT_ABANDON_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      data-testid={`checkout-abandon-${reason}`}
                      disabled={reasonPending !== null}
                      aria-busy={reasonPending === reason || undefined}
                      onClick={() => void pickReason(reason)}
                      className={CHIP}
                    >
                      {reasonPending === reason ? t('common.loading') : t(REASON_KEYS[reason])}
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : null}
        </>
      }
      action={
        <button
          type="button"
          data-testid="pending-checkout-cta"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => {
            void handleResume();
          }}
          className={PRO_BANNER_CTA}
        >
          <ProShine />
          {t(
            trial
              ? 'teacher.subscription.pendingCheckoutTrialCta'
              : 'teacher.subscription.pendingCheckoutCta',
          )}
        </button>
      }
    />
  );
}

export default PendingCheckoutBanner;
