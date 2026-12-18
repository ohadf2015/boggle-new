'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { TeacherProEarlyOfferCard } from '@/components/teacher/TeacherProEarlyOfferCard';
import {
  checkoutFailureKey,
  goToPolarCheckout,
  postTeacherProCheckout,
} from '@/lib/education/postTeacherProCheckout';
import {
  approachingFreeTierLimit,
  type FreeTierUsage,
} from '@/lib/education/pro/approachingFreeTierLimit';
import { shouldShowEarlyOffer } from '@/lib/education/pro/earlyOfferDismiss';
import {
  POST_GAME_OFFER_DISMISS_KEY,
  POST_GAME_REPORT_PLACEMENT,
  postGameOfferCopy,
} from '@/lib/education/pro/postGameOfferCopy';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { reportProOfferClick, reportProOfferImpression } from '@/lib/education/reportProCtaClick';
import { hasProAccess } from '@/lib/education/teacherPlanGate';
import { useUpsellImpression } from '@/lib/education/useUpsellImpression';
import { useFreeTierUsage } from '@/hooks/useFreeTierUsage';
import { KeepClassesSchoolQuoteLink } from '@/components/education/KeepClassesSchoolQuoteLink';
import { POST_GAME_SCHOOL_QUOTE_PLACEMENT } from '@/lib/education/pro/keepClassesOfferCopy';

function dismissedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(POST_GAME_OFFER_DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function dismissThisSession(): void {
  try {
    window.sessionStorage.setItem(POST_GAME_OFFER_DISMISS_KEY, '1');
  } catch {
    /* private mode: hide for this mount only */
  }
}

/**
 * Light Education Teacher Pro offer on the host post-game report.
 * Copy names missed words only when that list is real; otherwise the generic
 * benefit lines. Polar checkout is the same path as the home and class offers.
 * Never replaces the missed-words list or Play again.
 */
export function PostGameTeacherProOffer({
  language,
  missedWords = [],
  classroomId,
  usage: usageProp,
}: {
  language: string;
  missedWords?: readonly string[];
  classroomId?: string | null;
  usage?: FreeTierUsage;
}) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { loading, known, hasPro, status, trialUsed, accessTrialExpires, accessTrialEnded } = useTeacherPro();
  const [nowMs] = useState(() => Date.now());
  const [dismissed, setDismissed] = useState(false);
  const [dismissReady, setDismissReady] = useState(false);
  const [pending, setPending] = useState(false);
  const entitled =
    !loading && known === true && status !== 'past_due' && !hasProAccess({ hasPro, accessTrialExpires }, nowMs);
  // An explicit usage prop (tests, or a parent that already has the counts) skips a fetch.
  const loaded = useFreeTierUsage(classroomId, entitled && usageProp === undefined);
  const usage = usageProp ?? loaded.usage;
  const usageSettled = usageProp !== undefined || loaded.settled;
  const nearLimit = approachingFreeTierLimit(usage);
  const copy = postGameOfferCopy(language, missedWords);
  useEffect(() => {
    setDismissed(dismissedThisSession());
    setDismissReady(true);
  }, []);
  const free =
    dismissReady &&
    shouldShowEarlyOffer(dismissed, usage) &&
    !loading &&
    known === true &&
    status !== 'past_due' &&
    !hasProAccess({ hasPro, accessTrialExpires }, nowMs);
  const proOffer = resolveProOffer(
    language,
    { known: known === true, trialUsed, accessTrialExpires, accessTrialEnded },
    resultsTrialCopy(language),
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const offerRef = useRef({
    placement: POST_GAME_REPORT_PLACEMENT,
    locale: language,
    cta: proOffer.cta,
    offer: proOffer.offer,
  });
  offerRef.current = {
    placement: POST_GAME_REPORT_PLACEMENT,
    locale: language,
    cta: proOffer.cta,
    offer: proOffer.offer,
  };

  useEffect(() => {
    if (!free) return;
    reportProOfferImpression({ ...offerRef.current, stage: 'rendered' }, { userId });
  }, [free, userId]);
  useUpsellImpression(
    cardRef,
    free ? { cta: proOffer.cta, placement: POST_GAME_REPORT_PLACEMENT } : null,
    { locale: language },
    () => reportProOfferImpression({ ...offerRef.current, stage: 'viewed' }, { userId }),
  );

  const start = useCallback(async () => {
    if (pending || !free) return;
    setPending(true);
    try {
      const result = await postTeacherProCheckout(fetch, {
        trial: proOffer.checkoutTrial,
        locale: language,
        placement: POST_GAME_REPORT_PLACEMENT,
        source: POST_GAME_REPORT_PLACEMENT,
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
  }, [free, language, pending, proOffer.checkoutTrial, t]);

  if (!free) return null;

  // Withhold the close button until usage has settled, so a near-cap teacher
  // does not dismiss a card that will immediately come back.
  const dismiss =
    usageSettled && !nearLimit
      ? () => {
          dismissThisSession();
          setDismissed(true);
        }
      : undefined;

  return (
    <div ref={cardRef}>
      <TeacherProEarlyOfferCard
        testId="post-game-pro-offer"
        cardTestId="post-game-pro-offer-card"
        ctaTestId="post-game-pro-offer-cta"
        title={copy.title}
        body={copy.body}
        ctaLabel={pending ? t('common.loading') : proOffer.label}
        heroAlt={copy.heroAlt}
        pending={pending}
        placement={POST_GAME_REPORT_PLACEMENT}
        offer={proOffer.offer}
        dir={copy.dir}
        onDismiss={dismiss}
        dismissLabel={copy.dismiss}
        dismissTestId="post-game-pro-offer-dismiss"
        onActivate={() => {
          try {
            reportProOfferClick(offerRef.current);
          } catch {
            /* analytics must never block the till */
          }
          void start();
        }}
      >
        {/* Second way to keep the class: the existing school quote page. Inline under the
            CTA on the host-only results wall, so it never reaches students or interrupts play. */}
        <KeepClassesSchoolQuoteLink
          language={language}
          placement={POST_GAME_SCHOOL_QUOTE_PLACEMENT}
          tone="dialog"
          className="text-center"
        />
      </TeacherProEarlyOfferCard>
    </div>
  );
}
