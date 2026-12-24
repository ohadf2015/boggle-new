'use client';

import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { useState, useEffect, useRef } from 'react';
import nextDynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, Lock, Smile, ArrowRight, ChevronDown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { EducationFooter } from '@/components/education/EducationFooter';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { LandingHeader } from '@/components/education/landing/LandingHeader';
import { cn } from '@/lib/utils';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { polarTrialUx } from '@/lib/education/polarTrial';
import { trackTrialCtaView } from '@/lib/education/proFunnelTelemetry';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';
import { useUpgradeCheckout } from '@/hooks/useUpgradeCheckout';
import { useCheckoutBlockedInApp } from '@/hooks/useCheckoutBlockedInApp';
import { upgradeViewer, showTrialOffer } from '@/lib/education/pro/upgradeViewer';
import { readAskSchoolParams, type UpgradeTab } from '@/lib/education/pro/askSchool';
import { PlanComparisonMatrix } from '@/components/teacher/PlanComparisonMatrix';
import { UpgradePlanCards } from '@/components/teacher/pro/UpgradePlanCards';
import { AskSchoolPanel } from '@/components/teacher/pro/AskSchoolPanel';
import { SchoolPlanSection } from '@/components/teacher/pro/SchoolPlanSection';
import { TeacherProofLine } from '@/components/teacher/pro/TeacherProofLine';
import { UpgradeFaq } from '@/components/teacher/pro/UpgradeFaq';
import { ParentReportPack } from '@/components/teacher/pro/ParentReportPack';
import { ProPlanPanel, PlanCardsSkeleton } from '@/components/teacher/pro/ProPlanPanel';
import { UpgradeYourClasses } from '@/components/teacher/pro/UpgradeYourClasses';
import { entrySourceTag, isProOfferEntry } from '@/lib/education/pro/upgradeEntry';
import { sharedCheckoutTrialFlag } from '@/lib/education/checkoutTrial';
import { accessTrialLive, keepAfterTrialCopy } from '@/lib/education/pro/keepAfterTrialCopy';
import { cardAskAfterClassGame, showProCardAsk, trialCardAskTiming } from '@/lib/education/pro/accessTrialCheckout';
import { PreCheckoutExplainer } from '@/components/teacher/pro/PreCheckoutExplainer';
import { useClassrooms } from '@/hooks/useClassroom';
import { useTeacherReveal } from '@/components/teacher/motion/useTeacherReveal';
import { NB_ADVANCED } from '@/components/teacher/nb/nbStyles';
import { HeadingMascot } from '@/components/teacher/HeadingMascot';

const AuthModal = nextDynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

/** `hasSession`: the server saw a Supabase auth cookie, so first paint waits for the plan instead of pitching a trial. */
export default function UpgradePricingPageClient({ hasSession = false, yearAvailable = false }: { hasSession?: boolean; yearAvailable?: boolean } = {}) {
  const { t, language } = useLanguage();
  const isRTL = language === 'he';
  const { user, profile, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const { classrooms } = useClassrooms();
  const { tab: linkTab, requester, payToken, paid } = readAskSchoolParams(new URLSearchParams(searchParams?.toString() ?? ''));
  const [tab, setTab] = useState<UpgradeTab>(linkTab);
  const [askOpen, setAskOpen] = useState(false);
  const [matrixOpen, setMatrixOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const revealRef = useTeacherReveal<HTMLDivElement>(tab);
  const { hasPro, loading: proLoading, status, source, trialUsed, known, portalUrl, refresh, trialExpires, periodEnd, cancelAtPeriodEnd, accessTrialExpires, accessTrialEnded, grant, ranClassGame, planAccess } = useTeacherPro();

  const offerTrial = known === true && !proLoading && polarTrialUx({
    hasPro,
    status: status ?? 'active',
    source,
    trialUsed: trialUsed === true,
  }).offerTrial && !accessTrialEnded; // their free trial has ended: straight to paid, no second trial
  // The card ask waits for the free access window's last days: the only teachers
  // who ever met the card-required checkout minutes after approval bounced 2/2
  // (2026-10-24/26). 'too_early' swaps both CTAs for the free-window state.
  const cardAskTiming = cardAskAfterClassGame(trialCardAskTiming(accessTrialExpires), ranClassGame);
  const cardAskOpen = showProCardAsk(cardAskTiming);
  const viewer = upgradeViewer({ authLoading, signedIn: Boolean(user), proLoading, known: known === true, hasPro });
  const showTrial = showTrialOffer(viewer, offerTrial);

  // Conversion surface: PWAInstallPrompt and ComebackBonusWrapper read this and stay closed.
  useEffect(() => {
    document.body.classList.add('conversion-surface');
    return () => {
      document.body.classList.remove('conversion-surface');
    };
  }, []);

  useEffect(() => {
    trackGrowthEvent('iap_viewed', { product: 'teacher_pro' });
  }, []);

  // Count a trial view only once the viewer is resolved: while loading the trial is shown to
  // everyone (server render included), and Pro / trial-used accounts would inflate the count.
  useEffect(() => {
    if (!showTrial || viewer === 'loading' || !cardAskOpen) return;
    try {
      trackTrialCtaView({ source: 'upgrade_page' });
    } catch {
      /* analytics must never block the till */
    }
  }, [showTrial, viewer, cardAskOpen]);

  const blockedInApp = useCheckoutBlockedInApp();
  const entrySource = entrySourceTag(searchParams?.get('source'));
  const { pending, handleUpgrade, showAuthModal, setShowAuthModal, explainerFor, confirmExplainer, dismissExplainer } = useUpgradeCheckout({
    t, language, user, authLoading, proLoading, known, hasPro, offerTrial, entrySource, trialUsed: trialUsed === true,
  });
  // A teacher who tapped an in-product offer already chose: skip the second tap on a plan card.
  const autoOpened = useRef(false);
  useEffect(() => {
    if (autoOpened.current || !isProOfferEntry(entrySource)) return;
    if (viewer === 'loading' || viewer === 'pro' || blockedInApp) return;
    // Never auto-open a checkout while the free window has days to spare — that
    // is precisely the measured 0%-conversion path.
    if (!cardAskOpen) return;
    autoOpened.current = true;
    handleUpgrade(sharedCheckoutTrialFlag({ trial: showTrial, placement: entrySource }), { auto: true });
  }, [entrySource, viewer, blockedInApp, showTrial, handleUpgrade, cardAskOpen]);
  // Signed in and waiting on the entitlement: a skeleton, not a trial offer that flips away.
  // A payer who followed a teacher's link gets the payment, not the plan picker.
  const payView = tab === 'school' && (Boolean(payToken) || paid);
  const resolvingPlan = viewer === 'loading' && (Boolean(user) || hasSession);
  // The teacher app nav only links to signed-in screens; a visitor gets the public header instead.
  const publicVisitor = !user && !hasSession;

  const openSchool = () => {
    setTab('school');
    trackGrowthEvent('iap_viewed', { product: 'district_inquiry' });
    tabsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  // The two caps are interpolated from the tier config, never retyped into copy.
  const freeFeatures = [
    {
      label: t('teacher.subscription.freeClasses', {
        count: String(FREE_TIER_LIMITS.classes),
      }),
      included: true,
    },
    {
      label: t('teacher.subscription.freeStudents', {
        count: String(FREE_TIER_LIMITS.studentsPerClass),
      }),
      included: true,
    },
    {
      label: t('teacher.subscription.freeLiveGames', {
        count: String(FREE_TIER_LIMITS.liveClassGamesPerMonth),
      }),
      included: true,
    },
    { label: t('education.landing.pro.customLists'), included: true },
    { label: t('education.landing.pro.noAds'), included: true },
    { label: t('teacher.subscription.unlimitedClasses'), included: false },
    { label: t('education.landing.pro.analytics'), included: false },
    { label: t('eduPro.upgrade.freeMastery'), included: false },
    { label: t('eduPro.upgrade.freePractice'), included: false },
  ];

  const proFeatures = [
    t('teacher.subscription.featureOutcome2'),
    t('teacher.subscription.featureOutcome3'),
    t('teacher.subscription.featureOutcome4'),
    // Calm mode is the pedagogic reason a department pays, not a fifth toggle.
    t('teacher.subscription.featureOutcome5'),
    t('eduPro.upgrade.featureMastery'),
    t('eduPro.upgrade.featureMissedPractice'),
    t('eg2Pro.plans.featureParentPack'),
  ];

  const legalLinks = (
    <>
      {(['terms', 'refund', 'privacy'] as const).map((page) => (
        <Link
          key={page}
          href={`/${language}/legal/${page}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-edu-cyan-ink hover:text-edu-lime-ink font-bold text-xs underline transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
        >
          {t(page === 'terms' ? 'legal.termsOfService' : page === 'refund' ? 'legal.refundPolicy' : 'legal.privacyPolicy')}
          <span className="sr-only"> ({t('common.opensInNewTab')})</span>
        </Link>
      ))}
    </>
  );

  const trustChips = [
    { icon: ShieldCheck, label: t('teacher.subscription.trustCancel') },
    { icon: Lock, label: t('teacher.subscription.trustDataSafe') },
    { icon: Smile, label: t('eg2Pro.upgrade.trustStudents') },
  ];

  const tabButton = (value: UpgradeTab, label: string) => (
    <button
      type="button"
      role="tab"
      id={`upgrade-tab-${value}`}
      aria-selected={tab === value}
      aria-controls={`upgrade-panel-${value}`}
      onClick={() => setTab(value)}
      className={cn(
        'min-h-12 flex-1 rounded-neo-lg border-[3px] px-2 font-neo-display text-base font-black whitespace-nowrap shadow-edu-lip-sm transition-colors sm:flex-none sm:px-6',
        tab === value
          ? 'border-neo-black bg-neo-purple text-white'
          : 'border-edu-line bg-edu-surface text-edu-ink hover:bg-edu-tile',
      )}
    >
      {label}
    </button>
  );

  const legalFooter = (
    <div
      data-testid="upgrade-footer"
      className="hidden lg:block shrink-0 border-t border-edu-line/20 mt-8 pt-3 pb-3 px-4 text-center"
    >
      <p className="text-edu-ink/70 font-bold text-xs mb-1.5">{t('teacher.subscription.legalNote')}</p>
      <div className="flex flex-wrap justify-center gap-3">{legalLinks}</div>
    </div>
  );

  return (
    <EducationShell
      data-testid="education-shell"
      chromeFree={publicVisitor}
      header={publicVisitor ? <LandingHeader accessFrom={`/${language}/teacher/upgrade`} /> : undefined}
      contentClassName={cn('w-full px-4 lg:px-6', isRTL && 'rtl')}
    >
      <div ref={revealRef} className="mx-auto max-w-6xl pb-8 pt-4 lg:pt-6">
        {resolvingPlan ? (
          <PlanCardsSkeleton />
        ) : viewer === 'pro' ? (
          <>
            <h1 className="mb-4 font-neo-poster text-2xl font-extrabold tracking-[-0.01em] text-edu-ink [overflow-wrap:anywhere] md:text-3xl">{t('eg2Pro.tools.plansTitle')}</h1>
            <ProPlanPanel
              status={status}
              source={source}
              trialExpires={trialExpires}
              periodEnd={periodEnd}
              portalUrl={portalUrl}
              cancelAtPeriodEnd={cancelAtPeriodEnd}
              onResumed={() => void refresh()}
              paidYear={grant?.paid_year === true}
              included={proFeatures}
            />
            <section data-testid="pro-tools" className="mt-8">
              <h2 className="mb-3 font-neo-poster text-xl font-extrabold tracking-[-0.01em] text-edu-ink [overflow-wrap:anywhere] md:text-2xl">{t('eg2Pro.tools.title')}</h2>
              <ParentReportPack />
            </section>
            <UpgradeFaq />
          </>
        ) : (
          <>
            {payView ? null : <div ref={tabsRef} className="mb-6 flex flex-col gap-3 scroll-mt-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <p data-testid="upgrade-value-eyebrow" className="text-xs font-black uppercase tracking-widest text-edu-cyan-ink">
                    {t('teacher.subscription.proPlanName')}
                  </p>
                  <TeacherProofLine className="flex items-center gap-1.5 text-xs font-bold text-edu-ink/85" />
                </div>
                <h1 className="font-neo-display text-3xl font-black leading-tight text-edu-ink [overflow-wrap:anywhere] md:text-4xl" style={{ textWrap: 'balance' }}>
                  {t('teacher.subscription.upgradePricingTitle')}
                </h1>
              </div>
              <HeadingMascot moment="pro" testId="upgrade-heading-mascot" className="lg:self-center" />
              <div role="tablist" aria-label={t('eg2Pro.tabs.label')} className="flex gap-2 lg:shrink-0">
                {tabButton('teacher', t('eg2Pro.tabs.teacher'))}
                {tabButton('school', t('eg2Pro.tabs.school'))}
              </div>
            </div>}

            {tab === 'teacher' ? (
              <div id="upgrade-panel-teacher" role="tabpanel" aria-labelledby="upgrade-tab-teacher" data-testid="upgrade-hero-section">
                {blockedInApp ? (
                  <p data-testid="upgrade-not-in-app" className="rounded-neo-xl border-[3px] border-edu-line bg-edu-surface p-4 text-center text-sm font-bold text-edu-ink shadow-hard-lg">
                    {t('teacher.subscription.notInApp')}
                  </p>
                ) : (
                <UpgradePlanCards
                  keepsFreePlan={planAccess === 'kept_free'}
                  viewer={viewer}
                  freeFeatures={freeFeatures}
                  proFeatures={proFeatures}
                  showTrial={showTrial}
                  pending={pending}
                  onTrial={() => { void handleUpgrade(true); }}
                  onBuy={() => { void handleUpgrade(false); }}
                  onYear={yearAvailable ? () => { void handleUpgrade(false, { year: true }); } : undefined}
                  onSchool={openSchool}
                  manageBillingHref={portalUrl}
                  accessTrialEndsAt={accessTrialExpires}
                  accessTrialEnded={accessTrialEnded}
                  cardAskTiming={cardAskTiming}
                  askSchool={
                    askOpen ? (
                      <AskSchoolPanel
                        requesterName={String((profile as { display_name?: string } | null)?.display_name ?? '')}
                        origin={typeof window !== 'undefined' ? window.location.origin : ''}
                        yearAvailable={yearAvailable && Boolean(user)}
                      />
                    ) : (
                      <button
                        type="button"
                        data-testid="ask-school-toggle"
                        onClick={() => {
                          setAskOpen(true);
                          trackGrowthEvent('landing_cta_clicked', { cta: 'ask_school_open', source: 'teacher_upgrade' });
                        }}
                        className="inline-flex items-center justify-center gap-1 text-sm font-black text-neo-black underline decoration-2 underline-offset-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
                      >
                        {t('eg2Pro.plans.askSchool')} <DirectionalIcon icon={ArrowRight} className="h-3.5 w-3.5" />
                      </button>
                    )
                  }
                />
                )}
                <p className="mt-3 text-center text-xs font-bold text-edu-ink/70">
                  {t('eduPlans.cards.liveCapNote', { players: MAX_PLAYERS_PER_ROOM })}
                </p>
                <UpgradeYourClasses classes={classrooms} />
                <div data-testid="upgrade-legal-inline" className="lg:hidden mt-3 text-center">
                  <p className="text-edu-ink/70 font-bold text-xs mb-1">{t('teacher.subscription.legalNote')}</p>
                  <div className="flex flex-wrap justify-center gap-3">{legalLinks}</div>
                </div>
                <div data-tm className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {trustChips.map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      data-testid="trust-chip"
                      className="flex items-center gap-2 rounded-neo border-[3px] border-edu-line bg-edu-surface px-3 py-2 shadow-hard"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-edu-lime-ink" strokeWidth={2.5} aria-hidden />
                      <span className="text-xs font-bold leading-snug text-edu-ink">{label}</span>
                    </div>
                  ))}
                </div>
                <div data-tm className="mt-6">
                  <button
                    type="button"
                    data-testid="upgrade-matrix-toggle"
                    aria-expanded={matrixOpen}
                    onClick={() => setMatrixOpen((v) => !v)}
                    className={NB_ADVANCED}
                  >
                    {t('eg2Pro.compareAll')}
                    <ChevronDown className={cn('size-5 shrink-0 transition-transform motion-reduce:transition-none', matrixOpen && 'rotate-180')} aria-hidden="true" />
                  </button>
                  {matrixOpen ? <div className="mt-3"><PlanComparisonMatrix compact keepsFreePlan={planAccess === 'kept_free'} /></div> : null}
                </div>
              </div>
            ) : (
              <div id="upgrade-panel-school" role="tabpanel" aria-labelledby="upgrade-tab-school">
                <SchoolPlanSection requester={requester} payToken={payToken} paid={paid} />
              </div>
            )}

            {payView ? null : <div data-tm><UpgradeFaq /></div>}
          </>
        )}
        {legalFooter}
      </div>

      {/* CTA → explainer → Polar: the one screen that answers "what do I get,
          what does it cost, can I cancel" before the hosted checkout ask. */}
      {explainerFor && (
        <PreCheckoutExplainer
          mode={explainerFor}
          trialNote={accessTrialLive(accessTrialExpires) ? keepAfterTrialCopy(language, accessTrialExpires ?? '').note : undefined}
          pending={pending !== null}
          onConfirm={confirmExplainer}
          onBack={dismissExplainer}
        />
      )}

      {publicVisitor && <EducationFooter />}

      {/* onAuthSuccess re-reads the entitlement; the resume effect above then decides. */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode="signin"
          audience="teacher"
          signupHref={`/${language}/education/access?from=${encodeURIComponent(`/${language}/teacher/upgrade`)}`}
          onAuthSuccess={() => { void refresh(); }}
        />
      )}
    </EducationShell>
  );
}
