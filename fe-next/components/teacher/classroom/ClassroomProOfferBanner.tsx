'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useTeacherLiveGameRunning } from '@/hooks/useTeacherLiveGameRunning';
import {
  checkoutFailureKey,
  goToPolarCheckout,
  postTeacherProCheckout,
} from '@/lib/education/postTeacherProCheckout';
import { classroomProOfferCopy } from '@/lib/education/pro/classroomProOfferCopy';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { hasProAccess } from '@/lib/education/teacherPlanGate';
import {
  approachingFreeTierLimit,
  type FreeTierUsage,
} from '@/lib/education/pro/approachingFreeTierLimit';
import {
  dismissEarlyOfferThisSession,
  earlyOfferDismissedThisSession,
  shouldShowEarlyOffer,
} from '@/lib/education/pro/earlyOfferDismiss';
import { useUpsellImpression } from '@/lib/education/useUpsellImpression';
import { TeacherProEarlyOfferCard } from '../TeacherProEarlyOfferCard';

/** Polar checkout `source` and offer-funnel placement for the class page. */
export const CLASSROOM_PAGE_PLACEMENT = 'classroom_page';

/**
 * Teacher Pro offer on the class page, where an engaged teacher actually is.
 * Non-blocking: it never replaces the class, the roster, or Start a game.
 * Hidden for Pro (including a live access trial), while the entitlement is
 * unknown, and while a class is live — a mid-lesson tap does not convert.
 * Unknown live status fails open so a broken check never hides the offer.
 */
export function ClassroomProOfferBanner({
  live,
  usage,
}: {
  live: boolean | null;
  usage?: FreeTierUsage;
}) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { loading, known, hasPro, status, trialUsed, accessTrialExpires, accessTrialEnded } = useTeacherPro();
  const [nowMs] = useState(() => Date.now());
  // Dismiss is session-only. Read it after mount so SSR and the first client
  // paint agree (a useState(sessionStorage) initializer hydration-mismatches).
  const [dismissed, setDismissed] = useState(false);
  const [dismissReady, setDismissReady] = useState(false);
  const [pending, setPending] = useState(false);
  const copy = classroomProOfferCopy(language);
  const nearLimit = approachingFreeTierLimit(usage);
  useEffect(() => {
    setDismissed(earlyOfferDismissedThisSession());
    setDismissReady(true);
  }, []);
  // past_due is a dunning problem (update the card), not a new checkout.
  const free =
    dismissReady &&
    shouldShowEarlyOffer(dismissed, usage) &&
    !loading &&
    known === true &&
    status !== 'past_due' &&
    !hasProAccess({ hasPro, accessTrialExpires }, nowMs);
  const show = free && live !== true;
  const proOffer = resolveProOffer(
    language,
    { known: known === true, trialUsed, accessTrialExpires, accessTrialEnded },
    resultsTrialCopy(language),
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const offerRef = useRef({
    placement: CLASSROOM_PAGE_PLACEMENT,
    locale: language,
    cta: proOffer.cta,
    offer: proOffer.offer,
  });
  offerRef.current = {
    placement: CLASSROOM_PAGE_PLACEMENT,
    locale: language,
    cta: proOffer.cta,
    offer: proOffer.offer,
  };

  useEffect(() => {
    if (!show) return;
    reportProOfferImpression({ ...offerRef.current, stage: 'rendered' }, { userId });
  }, [show, userId]);
  useUpsellImpression(
    cardRef,
    show ? { cta: proOffer.cta, placement: CLASSROOM_PAGE_PLACEMENT } : null,
    { locale: language },
    () => reportProOfferImpression({ ...offerRef.current, stage: 'viewed' }, { userId }),
  );

  const start = useCallback(async () => {
    if (pending || !show) return;
    setPending(true);
    try {
      const result = await postTeacherProCheckout(fetch, {
        trial: proOffer.checkoutTrial,
        locale: language,
        placement: CLASSROOM_PAGE_PLACEMENT,
        source: CLASSROOM_PAGE_PLACEMENT,
      });
      if (!result.ok) {
        toast.error(t(checkoutFailureKey(result)));
        return;
      }
      goToPolarCheckout(result.url);
    } catch {
      toast.error(t('teacher.subscription.checkoutError'));
    } finally {
      setPending(false);
    }
  }, [show, language, pending, proOffer.checkoutTrial, t]);

  if (!show) return null;

  const title = proOffer.title ?? copy.title;
  const dismiss = nearLimit
    ? undefined
    : () => {
        dismissEarlyOfferThisSession();
        setDismissed(true);
      };

  return (
    <div ref={cardRef}>
      <TeacherProEarlyOfferCard
        testId="classroom-pro-offer"
        cardTestId="classroom-pro-offer-card"
        ctaTestId="classroom-pro-offer-cta"
        title={title}
        body={copy.body}
        ctaLabel={pending ? t('common.loading') : proOffer.label}
        heroAlt={t('teacher.subscription.upsellHeroAlt')}
        pending={pending}
        placement={CLASSROOM_PAGE_PLACEMENT}
        offer={proOffer.offer}
        dir={copy.dir}
        onDismiss={dismiss}
        dismissLabel={copy.dismiss}
        dismissTestId="classroom-pro-offer-dismiss"
        onActivate={() => {
          try {
            reportProOfferClick(offerRef.current);
          } catch {
            /* analytics must never block the till */
          }
          void start();
        }}
      />
    </div>
  );
}

/** Class-page mount. Live status is read here so the page stays free of the hook. */
export function ClassroomProOffer({ usage }: { usage?: FreeTierUsage } = {}) {
  const live = useTeacherLiveGameRunning(true);
  return <ClassroomProOfferBanner live={live} usage={usage} />;
}
