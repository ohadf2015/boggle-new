'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { m } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { EduMascot } from '@/components/education/EduMascot';
import { EDU_MOTION, useReducedMotionSafe } from '@/components/education/motion';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { NB_PRIMARY, NB_SECONDARY } from '@/components/teacher/nb/nbStyles';
import { CancelReasonChips, ResumeProButton, planEndDate } from '@/components/teacher/TeacherProTrialCanceledBanner';
import { TrialChargeCard } from '@/components/teacher/trial/TrialChargeCard';
import { TrialFeedbackBox } from '@/components/teacher/trial/TrialFeedbackBox';
import { useCheckoutBlockedInApp } from '@/hooks/useCheckoutBlockedInApp';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { teacherTrialPageCopy, trialPageState } from '@/lib/education/pro/teacherTrialPageCopy';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { cn } from '@/lib/utils';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

/**
 * Where the day-before email lands. The date, the amount and the cancel button are in the first
 * screen and never wait for an animation; cancelling asks nothing, and the questions come after.
 */
export default function TeacherTrialPageClient() {
  const { t, language } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const pro = useTeacherPro();
  const still = useReducedMotionSafe();
  const blockedInApp = useCheckoutBlockedInApp();
  const [cancelling, setCancelling] = useState(false);
  const [failed, setFailed] = useState(false);
  const [cancelledNow, setCancelledNow] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const viewed = useRef(false);

  const signedOut = !authLoading && !user;
  const ready = !authLoading && !!user && !pro.loading;
  const base = trialPageState(pro);
  const state = base !== 'none' && cancelledNow ? 'cancelled' : base;
  const copy = teacherTrialPageCopy(language, planEndDate(pro.trialExpires ?? pro.periodEnd, language));

  useEffect(() => {
    if (!ready || viewed.current) return;
    viewed.current = true;
    trackGrowthEvent('teacher_trial_page_viewed', { state: base });
  }, [ready, base]);

  const cancel = async () => {
    if (cancelling) return;
    setCancelling(true);
    setFailed(false);
    try {
      const res = await fetch('/api/subscription/cancel', { method: 'POST', credentials: 'same-origin' });
      if (!res.ok) throw new Error(`cancel ${res.status}`);
      setCancelledNow(true);
      trackGrowthEvent('teacher_trial_cancel_completed', { state: base });
      headingRef.current?.focus();
      void pro.refresh();
    } catch {
      setFailed(true);
    } finally {
      setCancelling(false);
    }
  };

  const resumed = () => {
    setCancelledNow(false);
    void pro.refresh();
  };

  return (
    <EducationShell className={cn(copy.dir === 'rtl' && 'rtl')} tabs={false} scrollRegionLabel={t('teacher.subscription.trialManageCta')}>
      <main dir={copy.dir} className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-10">
        {signedOut ? (
          <section data-testid="trial-page-signin" className="flex flex-col items-center gap-4 py-10 text-center">
            <EduMascot moment="welcome" size={144} className="size-32" />
            <h1 className="text-balance font-neo-display text-3xl font-black text-edu-ink">{copy.signInTitle}</h1>
            <button type="button" onClick={() => setShowAuth(true)} className={cn(NB_PRIMARY, 'px-8')}>{copy.signIn}</button>
            {showAuth ? <AuthModal isOpen onClose={() => setShowAuth(false)} initialMode="signin" audience="teacher" onAuthSuccess={() => { setShowAuth(false); void pro.refresh(); }} /> : null}
          </section>
        ) : !ready ? (
          <div data-testid="trial-page-loading" aria-busy="true" className="space-y-4">
            <div className="h-20 rounded-neo-lg bg-edu-ink/10" />
            <div className="h-56 rounded-neo-xl bg-edu-ink/10" />
          </div>
        ) : state === 'none' ? (
          <section data-testid="trial-page-none" className="flex flex-col items-center gap-3 py-10 text-center">
            <EduMascot moment="shield" size={144} className="size-32" />
            <h1 className="text-balance font-neo-display text-3xl font-black text-edu-ink">{copy.noneTitle}</h1>
            <p className="font-neo-body text-base font-bold text-edu-ink/85">{copy.noneBody}</p>
            <Link href={`/${language}/teacher`} className={cn(NB_PRIMARY, 'mt-2 px-8')}>{copy.home}</Link>
          </section>
        ) : (
          <div data-testid="trial-page" data-state={state}>
            <div className="flex items-center gap-4">
              <m.span
                key={state}
                className="shrink-0"
                initial={still ? false : { scale: 0.6, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={EDU_MOTION.spring.pop}
              >
                <EduMascot moment={state === 'cancelled' ? 'shield' : 'pro'} size={112} className="size-20 sm:size-28" />
              </m.span>
              <h1 ref={headingRef} tabIndex={-1} aria-live="polite" className="text-balance font-neo-display text-2xl font-black leading-tight text-edu-ink outline-none sm:text-4xl">
                {state === 'cancelled' ? copy.cancelledTitle : state === 'paid' ? copy.paidTitle : copy.trialTitle}
              </h1>
            </div>

            <TrialChargeCard copy={copy} chargeAt={pro.trialExpires ?? pro.periodEnd} language={language} cancelled={state === 'cancelled'} still={still} className="mt-5" />

            {state === 'cancelled' ? (
              <>
                <p className="mt-4 font-neo-body text-base font-bold text-edu-ink">{copy.cancelledBody}</p>
                {blockedInApp ? null : <CancelReasonChips key={String(pro.cancelAtPeriodEnd)} initialReason={pro.cancelReason} />}
              </>
            ) : (
              <>
                <p className="mt-4 font-neo-body text-base font-bold text-edu-ink">{copy.keepsLine}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button type="button" data-testid="trial-page-cancel" onClick={() => void cancel()} disabled={cancelling} aria-busy={cancelling || undefined} className={cn(NB_PRIMARY, 'bg-neo-pink disabled:cursor-wait')}>
                    {cancelling ? t('common.loading') : state === 'paid' ? copy.cancelPaid : copy.cancelTrial}
                  </button>
                  <Link href={`/${language}/teacher`} data-testid="trial-page-keep" className={cn(NB_SECONDARY, 'min-h-[56px]')}>{copy.keep}</Link>
                </div>
                {failed ? <p role="alert" className="mt-3 font-neo-body text-base font-black text-edu-pink-ink">{copy.error}</p> : null}
              </>
            )}

            <TrialFeedbackBox copy={copy} still={still} className="mt-6" />
            {state === 'cancelled' && !blockedInApp ? <ResumeProButton onResumed={resumed} className="mt-6" /> : null}
          </div>
        )}
      </main>
    </EducationShell>
  );
}
