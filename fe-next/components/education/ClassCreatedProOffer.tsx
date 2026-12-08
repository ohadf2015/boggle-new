'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { checkoutFailureKey, goToPolarCheckout, postTeacherProCheckout } from '@/lib/education/postTeacherProCheckout';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { proCopyLines, proCopyVariant } from '@/lib/education/pro/proCopyExperiment';
import { classCreatedTrialCopy, trialCopyBase, TRIAL_COPY_RTL } from '@/lib/education/pro/trialCtaCopy';
import { classCreatedOfferDismissed, dismissClassCreatedOffer } from '@/lib/education/pro/classCreatedOfferDismiss';
import { useProOfferSlot } from '@/lib/education/pro/useProOfferSlot';
import { reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { useUpsellImpression } from '@/lib/education/useUpsellImpression';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { TeacherProEarlyOfferCard } from '@/components/teacher/TeacherProEarlyOfferCard';
import { ProOfferCompactLink } from '@/components/education/results/ProOfferCompactLink';

/** Offer-funnel placement and Polar checkout `source` for the offer under a brand-new class. */
export const CLASS_CREATED_OFFER_PLACEMENT = 'class_created' as const;

/**
 * Teacher Pro offer on the class-ready screen, right after a teacher makes a class.
 * Same light Education card and Higgsfield hero as the Home and class-page offers.
 *
 * Free plan or a live free access window: hidden for Pro, a Polar trial, billing trouble
 * (past_due is a card problem, not a new checkout), and while the entitlement is unknown.
 * Teachers inside a live access window see the "keep Teacher Pro after your free trial"
 * variant (`data-offer="keep_after_trial"`, also the `offer` on every event). Dismissible for 14 days on this device; at most one full card per browser
 * session (later mounts get the one-line link). The button starts the same Polar
 * checkout as the in-app offers (trial, trial to the end of the access window, or plain $9/mo once the trial is used).
 */
export function ClassCreatedProOffer({ className }: { className?: string }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { loading, known, hasPro, status, trialUsed, accessTrialExpires, accessTrialEnded } = useTeacherPro();
  // Read after mount so SSR and the first client paint agree and a dismissed card never flashes.
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    setDismissed(classCreatedOfferDismissed());
  }, []);

  const eligible =
    dismissed === false &&
    !loading &&
    known === true &&
    status !== 'past_due' &&
    // hasPro covers paid Pro and a Polar trial. A live free access window is NOT excluded: it gets
    // its own "keep Teacher Pro" variant (resolveProOffer -> keep_after_trial).
    !hasPro;
  const slot = useProOfferSlot(userId, eligible);
  const show = eligible && slot === 'full';
  const compact = eligible && slot === 'compact';

  const base = classCreatedTrialCopy(language);
  const proOffer = resolveProOffer(language, { known: known === true, trialUsed, accessTrialExpires, accessTrialEnded }, base);
  const variant = proCopyVariant(userId);
  const lines = proCopyLines(language, variant, proOffer, { accessTrialExpires, placement: CLASS_CREATED_OFFER_PLACEMENT });
  const dir = TRIAL_COPY_RTL.has(trialCopyBase(language)) ? 'rtl' : undefined;

  const cardRef = useRef<HTMLDivElement>(null);
  const offerRef = useRef({ placement: CLASS_CREATED_OFFER_PLACEMENT, locale: language, cta: proOffer.cta, offer: proOffer.offer });
  offerRef.current = { placement: CLASS_CREATED_OFFER_PLACEMENT, locale: language, cta: proOffer.cta, offer: proOffer.offer };
  const renderedRef = useRef(false);
  useEffect(() => {
    if (!show || renderedRef.current) return;
    renderedRef.current = true;
    reportProOfferImpression({ ...offerRef.current, stage: 'rendered' }, { userId });
  }, [show, userId]);
  useUpsellImpression(
    cardRef,
    show ? { cta: proOffer.cta, placement: CLASS_CREATED_OFFER_PLACEMENT } : null,
    { locale: language },
    () => reportProOfferImpression({ ...offerRef.current, stage: 'viewed' }, { userId }),
  );

  const start = useCallback(async () => {
    if (pending) return;
    setPending(true);
    try {
      const result = await postTeacherProCheckout(fetch, {
        trial: proOffer.checkoutTrial,
        locale: language,
        placement: CLASS_CREATED_OFFER_PLACEMENT,
        source: CLASS_CREATED_OFFER_PLACEMENT,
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
  }, [pending, proOffer.checkoutTrial, language, t]);

  if (compact) {
    return (
      <ProOfferCompactLink
        onActivate={() => void start()}
        pending={pending}
        label={proOffer.label}
        placement={CLASS_CREATED_OFFER_PLACEMENT}
        language={language}
        cta={proOffer.cta}
        offer={proOffer.offer}
        userId={userId}
        variant={variant}
        className={className}
      />
    );
  }
  if (!show) return null;

  return (
    <div ref={cardRef} className={className}>
      <TeacherProEarlyOfferCard
        testId="class-created-pro-offer"
        cardTestId="class-created-pro-offer-card"
        ctaTestId="class-created-pro-offer-cta"
        title={lines.title}
        body={lines.body}
        ctaLabel={pending ? t('common.loading') : proOffer.label}
        heroAlt={t('teacher.subscription.upsellHeroAlt')}
        pending={pending}
        placement={CLASS_CREATED_OFFER_PLACEMENT}
        offer={proOffer.offer}
        dir={dir}
        onDismiss={() => {
          dismissClassCreatedOffer();
          try {
            trackGrowthEvent('landing_cta_clicked', { cta: 'teacher_pro_trial_dismiss', source: CLASS_CREATED_OFFER_PLACEMENT });
          } catch {
            /* analytics must never block */
          }
          setDismissed(true);
        }}
        dismissLabel={base.dismiss}
        dismissTestId="class-created-pro-offer-dismiss"
        onActivate={() => {
          try {
            reportProOfferClick(offerRef.current);
          } catch {
            /* analytics must never block the till */
          }
          void start();
        }}
      >
        <p data-testid="class-created-pro-offer-note" className="text-center text-xs font-semibold text-edu-ink/70">
          {proOffer.note}
        </p>
        <div className="border-t-2 border-dashed border-edu-line pt-2 text-center">
          <Link
            href={`/${language}/education/for-schools?source=${CLASS_CREATED_OFFER_PLACEMENT}`}
            data-testid="class-created-school-quote-link"
            onClick={() => {
              try {
                trackGrowthEvent('landing_cta_clicked', { cta: 'district_upsell', source: CLASS_CREATED_OFFER_PLACEMENT });
              } catch {
                /* analytics must never block */
              }
            }}
            className="text-sm font-bold text-edu-ink underline underline-offset-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            {base.quoteCta}
          </Link>
        </div>
      </TeacherProEarlyOfferCard>
    </div>
  );
}

export default ClassCreatedProOffer;
