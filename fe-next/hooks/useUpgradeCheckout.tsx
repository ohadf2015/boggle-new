'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { checkoutFailureKey, isCheckoutBlockedInApp } from '@/lib/education/postTeacherProCheckout';
import {
  markResumeCheckoutIntent,
  clearResumeCheckoutIntent,
  consumeResumeCheckoutIntent,
  consumeResumeTrialFlag,
  consumeResumeYearFlag,
} from '@/lib/teacher/resumeCheckout';
import {
  trackTrialCtaTap,
  trackTeacherProUpgradeClick,
  trackTeacherProCheckoutStarted,
  trackTeacherProCheckoutRedirect,
  trackEduProCheckoutFailed,
} from '@/lib/education/proFunnelTelemetry';
import { resumeDecision } from '@/lib/education/pro/resumeDecision';
import { sharedCheckoutTrialFlag, isAtCapCheckoutPlacement } from '@/lib/education/checkoutTrial';
import { attributionBody } from '@/utils/eventContext';

type Plan = 'trial' | 'paid' | 'year';
type T = (key: string, params?: Record<string, string | number>) => string;

interface Args {
  t: T;
  language: string;
  user: unknown;
  authLoading: boolean;
  proLoading: boolean;
  known: boolean | undefined;
  hasPro: boolean;
  offerTrial: boolean;
  entrySource?: string | null;
  /** A Polar trial was already used: the server refuses a second, even from a cap wall. */
  trialUsed?: boolean;
}

/**
 * Whether this plan click is a trial checkout. A cap-wall entry asks for a trial,
 * but not for a teacher who already used one: the server (polarTrialBlocked) opens
 * a paid checkout then, so the explainer must say "$9 today", not "14 days free".
 */
export function upgradeAsksTrial(args: { trial: boolean; year: boolean; entrySource: string | null; trialUsed?: boolean }): boolean {
  if (args.year) return false;
  if (!sharedCheckoutTrialFlag({ trial: args.trial, placement: args.entrySource })) return false;
  return !(isAtCapCheckoutPlacement(args.entrySource) && args.trialUsed === true);
}

/**
 * The plan page's checkout: CTA → pre-checkout explainer (what the trial
 * includes, price after trial, cancel-anytime) → POST the Polar checkout.
 * A 401 opens sign-in and resumes the remembered intent once the entitlement
 * is read — that resume skips the explainer because the teacher already
 * confirmed it before being sent to auth (a Pro account is never sent to buy
 * Pro again).
 */
export function useUpgradeCheckout({ t, language, user, authLoading, proLoading, known, hasPro, offerTrial, entrySource = null, trialUsed = false }: Args) {
  const [pending, setPending] = useState<null | Plan>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [explainerFor, setExplainerFor] = useState<null | Plan>(null);

  const runCheckout = useCallback(async (plan: Plan) => {
    const year = plan === 'year';
    const askTrial = upgradeAsksTrial({ trial: plan === 'trial', year, entrySource, trialUsed });
    setPending(year ? 'year' : askTrial ? 'trial' : 'paid');
    try {
      trackTeacherProUpgradeClick({
        page: typeof window !== 'undefined' ? window.location.pathname : `/${language}/teacher/upgrade`,
        locale: language,
        placement: 'teacher_upgrade',
      });
      trackTeacherProCheckoutStarted({ trial: askTrial, signed_in: Boolean(user), source: entrySource });
    } catch {
      /* analytics must never block the till */
    }
    try {
      const response = await fetch('/api/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trial: askTrial,
          ...(year ? { plan: 'year' } : {}),
          locale: language,
          ...(entrySource ? { source: entrySource } : {}),
          ...(isAtCapCheckoutPlacement(entrySource) ? { placement: entrySource } : {}),
          ...attributionBody(),
        }),
      });
      if (!response.ok) {
        if (response.status === 401) {
          // Designed anon gate: open sign-in and resume. Not a failed checkout.
          toast.error(t('teacher.subscription.signInRequired'));
          markResumeCheckoutIntent({ trial: askTrial, ...(year ? { year } : {}) });
          setShowAuthModal(true);
          return;
        }
        // 409 is the server's "a live subscription already exists" (past_due past
        // grace, or Pro bought in another tab): a retry can never succeed, so say
        // what checkoutFailureKey says everywhere else instead of "try again".
        if (response.status === 409) {
          toast.error(t('teacher.subscription.alreadySubscribed'));
          return;
        }
        // 503 is the server's own "till is shut": retrying cannot fix it, so say where to go instead.
        if (response.status === 503) {
          toast.error(
            <span>
              {t('eg2Pro.upgrade.checkoutOffline')}{' '}
              <a href={`/${language}/contact`} className="font-black underline">{t('eg2Pro.upgrade.contactUs')}</a>
            </span>,
            { duration: 8000 },
          );
          return;
        }
        toast.error(t(checkoutFailureKey({ ok: false, status: response.status })));
        return;
      }
      clearResumeCheckoutIntent();
      const { url } = await response.json();
      try {
        trackTeacherProCheckoutRedirect({ trial: askTrial });
      } catch {
        /* analytics must never block the till */
      }
      window.location.href = url;
    } catch {
      try {
        trackEduProCheckoutFailed({ reason: 'network', placement: 'teacher_upgrade', trial: askTrial });
      } catch {
        /* analytics must never block the till */
      }
      toast.error(t('teacher.subscription.checkoutError'));
    } finally {
      setPending(null);
    }
  }, [t, language, user, entrySource, trialUsed]);

  // CTA opens the explainer, not the till. The confirm button runs the checkout.
  const handleUpgrade = useCallback((trial: boolean, opts?: { auto?: boolean; year?: boolean }) => {
    const askTrial = upgradeAsksTrial({ trial, year: opts?.year === true, entrySource, trialUsed });
    if (isCheckoutBlockedInApp()) {
      if (!opts?.auto) toast(t('teacher.subscription.notInApp'));
      return;
    }
    if (askTrial && !opts?.auto) {
      try {
        trackTrialCtaTap({ source: 'upgrade_page' });
      } catch {
        /* analytics must never block the till */
      }
    }
    setExplainerFor(opts?.year ? 'year' : askTrial ? 'trial' : 'paid');
  }, [t, entrySource, trialUsed]);

  const confirmExplainer = useCallback(() => {
    const mode = explainerFor;
    setExplainerFor(null);
    if (mode) void runCheckout(mode);
  }, [explainerFor, runCheckout]);

  // Resume after sign-in only once the entitlement is read: the server turns an ineligible
  // trial into a paid checkout, and a Pro account must not be sent to buy Pro again.
  // runCheckout directly: the teacher already confirmed the explainer before the 401.
  useEffect(() => {
    if (authLoading || !user || proLoading || known !== true) return;
    if (!consumeResumeCheckoutIntent()) return;
    const trial = consumeResumeTrialFlag();
    const year = consumeResumeYearFlag();
    setShowAuthModal(false);
    const decision = resumeDecision({ trial, proLoading, known: true, hasPro, offerTrial });
    if (decision === 'checkout-trial') void runCheckout('trial');
    else if (decision === 'checkout-paid') void runCheckout(year ? 'year' : 'paid');
    else if (decision === 'trial-used') toast(t('eg2Pro.upgrade.trialUsed'));
    else if (decision === 'already-pro') toast.success(t('eg2Pro.upgrade.alreadyPro'));
  }, [user, authLoading, proLoading, known, hasPro, offerTrial, runCheckout, t]);

  return { pending, handleUpgrade, showAuthModal, setShowAuthModal, explainerFor, confirmExplainer, dismissExplainer: () => setExplainerFor(null) };
}
