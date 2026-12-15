/** Teacher Home: the class desk hero, results and roster, the Teacher Pro offer, then ready-to-run sessions and the week challenge. */
'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { pickHomeAsk } from '@/lib/education/teacherBannerPriority';
import { useTeacherReveal } from './motion/useTeacherReveal';
import { TeacherHqWelcome } from './TeacherHqWelcome';
import { greetingName } from './home/greetingName';
import { HomeHero } from './home/HomeHero';
import { HomeJoinGoal } from './home/HomeJoinGoal';
import { HomeNextLesson } from './home/HomeNextLesson';
import { EndedCodeTriesNotice } from './hq/EndedCodeTriesNotice';
import { belowStudentGoal } from './hq/studentGoal';
import { HomeClassMeta } from './home/HomeClassList';
import { StudentCapMeter } from './StudentCapMeter';
import { AssignmentCapMeter } from './AssignmentCapMeter';
import { HomeWeekChallenge } from './home/HomeWeekChallenge';
import { useHomeRoster } from './home/HomeRosterLive';
import { HomeDeskBoard } from './home/HomeDeskBoard';
import { DashboardProOfferCard } from './home/DashboardProOfferCard';
import { HomeOnboardingCard } from './home/HomeOnboardingCard';
import { HomeOnboardingPractice } from './home/HomeOnboardingPractice';
import { HomeHowItWorks } from './home/HomeHowItWorks';
import { HomeReportsDialog, HomeReviewDialog } from './home/HomeDialogs';
import { useAssignCreator } from './home/useAssignCreator';
import { useCheckoutReturn } from './home/useCheckoutReturn';
import { RehearseWithBotsButton } from './home/RehearseWithBotsButton';
import { TryAsStudentLink } from './home/TryAsStudentLink';
import { HomeSessionRail } from './home/HomeSessionRail';
import { HERO_SECONDARY, HERO_SECONDARY_WRAP } from './home/homeStyles';
import { WaitingStudentsNudge } from './home/WaitingStudentsNudge';
import { RepeatClassNudge } from './home/RepeatClassNudge';
import { ClassroomWeekPanel } from './digest/ClassroomWeekPanel';
import { TeacherHomeView } from './home/TeacherHomeView';
import { useHomeWeekLoop } from './home/useHomeWeekLoop';
import { useClassrooms } from '@/hooks/useClassroom';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useTeacherActivationProgress } from '@/hooks/useTeacherActivationProgress';
import { useTrialFirstSession } from '@/hooks/useTrialFirstSession';
import { useTeacherWeekStats } from '@/hooks/useTeacherWeekStats';
import { useTeacherLiveGameRunning } from '@/hooks/useTeacherLiveGameRunning';
import { useClassStudentPreview } from '@/hooks/useClassStudentPreview';
import { useLessons } from '@/hooks/useVocabularyLesson';
import { classLessonProfile, railLanguages, type RailLesson } from '@/lib/education/homeSessionRail';
import { isPackLanguage } from '@/lib/education/themedPacks';
import { useTeacherDashboardDeepLink } from '@/hooks/useTeacherDashboardDeepLink';
import { trackEduTeacherDashboardViewed, trackTeacherOnboardingStep } from '@/lib/education/telemetry';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { homeNextStep, homeOnboarding, type HomeOnboardingStepId } from '@/lib/education/homeOnboarding';
import { teacherHostHref } from '@/lib/education/teacherHostHref';
import { teacherResultsHref } from '@/lib/education/teacherResultsHref';
import { hasProAccess, isDigestOverFreeTierCaps } from '@/lib/education/teacherPlanGate';
import { trackFirstRoundGuideClicked, trackFirstRoundGuideShown } from '@/lib/education/firstRoundGuideTelemetry';
import {
  captureTeacherOnboardingCompletedIfOpened,
  captureTeacherOnboardingOpened,
} from '@/lib/education/teacherOnboardingGate';
import { isTeacherProfile } from '@/lib/education/teacherRole';
import { TeacherWorkspaceProCard } from '@/components/education/TeacherWorkspaceProCard';

// Only needed once a teacher opens "create assignment" (click or ?assign=1 deep link) — never on first paint.
// Imports the barrel (not the file directly) so existing tests' `vi.mock('.../assignments', ...)` still intercepts it.
const AssignmentCreator = dynamic(() => import('./assignments').then((m) => m.AssignmentCreator), { ssr: false });

export interface TeacherDashboardProps {
  /** Account-state strip for a teacher already on (or just off) a Pro trial: days left / renew. */
  banner?: ReactNode;
  /** Billing trouble on a paid plan (declined renewal). Sits right under the greeting, above the desk, with or without classes. */
  alert?: ReactNode;
  winback?: ReactNode;
}

type T = (key: string, params?: Record<string, string | number>) => string;

function greetingKey(hour: number): string {
  if (hour < 12) return 'eduShell.home.greetMorning';
  if (hour < 18) return 'eduShell.home.greetAfternoon';
  return 'eduShell.home.greetEvening';
}

export default function TeacherDashboard({ banner, alert: accountAlert, winback }: TeacherDashboardProps = {}) {
  const { t: rawT, language } = useLanguage();
  const t = rawT as T;
  const { profile, user } = useAuth();
  const searchParams = useSearchParams();
  const deepLink = useTeacherDashboardDeepLink();
  const isRTL = language === 'he';

  const classroomsState = useClassrooms();
  const classrooms = useMemo(() => classroomsState.classrooms ?? [], [classroomsState.classrooms]);
  const classroomsLoading = classroomsState.isLoading === true;
  const classroomsError = classroomsState.error ?? null;
  const pro = useTeacherPro();
  const { hasPro, loading: proLoading } = pro;
  const activation = useTeacherActivationProgress();
  const week = useTeacherWeekStats(classrooms, !classroomsLoading && !classroomsError, language);
  const studentPreview = useClassStudentPreview(classrooms, !classroomsLoading && !classroomsError);
  const lessons = useLessons();
  // Fail open: a slow lessons read must not hold the rail; it then ranks without the class grade.
  const [lessonsCapped, setLessonsCapped] = useState(false);
  useEffect(() => {
    if (!lessons.isLoading) return;
    const id = setTimeout(() => setLessonsCapped(true), 2500);
    return () => clearTimeout(id);
  }, [lessons.isLoading]);

  const [selectedId, setSelectedId] = useState('');
  const requestedClassroomId = searchParams?.get('classroomId') ?? null;
  // Resolved together with the default, never as a second pick that lands later (pitfall class 1).
  const effectiveId =
    classrooms.find((c) => c.id === selectedId)?.id ??
    classrooms.find((c) => c.id === requestedClassroomId)?.id ??
    classrooms[0]?.id ??
    '';

  const assign = useAssignCreator(deepLink.openAssignment, language);
  const firstSession = useTrialFirstSession({
    teacherId: user?.id,
    locale: language,
    status: pro.status,
    known: pro.known,
    loading: proLoading || classroomsLoading,
    classrooms,
    classroomsReady: !classroomsLoading && !classroomsError,
    liveStarted: activation.progress.liveStarted,
    gamesPlayed: Object.keys(week.summary?.lastPlayedAt ?? {}).length,
    classroomId: effectiveId || null,
    assignmentRefreshKey: assign.open ? 'open' : 'closed',
    onOpenAssignment: () => assign.openWith(),
  });
  // The trial recall waits for a first class game; unread history counts as none.
  const alert = accountAlert ?? (Object.keys(week.summary?.lastPlayedAt ?? {}).length > 0 ? winback : undefined);
  const [lessonsOpen, setLessonsOpen] = useState(() => deepLink.reviewWords.length > 0);
  const welcomeKind = useCheckoutReturn(searchParams?.get('checkout') === 'success', pro);

  const studentCount = classrooms.reduce((n, c) => n + (c.member_count ?? 0), 0);
  // Sent once both sources resolve: "0 classrooms" mid-load is a false zero.
  const viewTracked = useRef(false);
  useEffect(() => {
    if (classroomsLoading || proLoading || viewTracked.current) return;
    viewTracked.current = true;
    trackEduTeacherDashboardViewed({ classroomCount: classrooms.length, studentCount, hasPro });
  }, [classroomsLoading, proLoading, classrooms.length, studentCount, hasPro]);

  const onboarding = homeOnboarding({
    classroomCount: classrooms.length,
    studentCount,
    inviteCopied: activation.progress.inviteCopied,
    liveStarted: activation.progress.liveStarted,
    roomOpened: activation.progress.roomOpened,
    gamesPlayed: Object.keys(week.summary?.lastPlayedAt ?? {}).length,
    dismissed: activation.progress.dismissed,
  });
  const newClassHref = `/${language}/teacher/classroom/new`;
  const resultsHref = teacherResultsHref(language, effectiveId);
  const shareCodeHref = effectiveId ? `${newClassHref}?classroomId=${encodeURIComponent(effectiveId)}` : newClassHref;
  const onboardingHrefs: Record<HomeOnboardingStepId, string> = {
    createClass: newClassHref,
    shareCode: shareCodeHref,
    // Room already open but nobody joined: the next nudge is the invite/QR,
    // not another empty room.
    tryDemo: onboarding.awaitingPlayers
      ? shareCodeHref
      : teacherHostHref(language, { classroomId: effectiveId || undefined, minutes: 2 }),
  };

  const ready = !classroomsLoading && activation.ready;
  const hasClasses = classrooms.length > 0;
  const firstName = greetingName(profile?.display_name);
  const [nowMs] = useState(() => Date.now());
  const hour = new Date(nowMs).getHours();

  const accountBanner = hasClasses ? (banner ?? null) : null;

  const selectedClassroom = classrooms.find((c) => c.id === effectiveId) ?? null;
  const shareCardShown = selectedClassroom !== null && belowStudentGoal(selectedClassroom.member_count);
  const rosterShown = hasPro && selectedClassroom !== null && (selectedClassroom.member_count ?? 0) > 0;
  const roster = useHomeRoster(rosterShown && selectedClassroom ? selectedClassroom.id : '', nowMs);
  const overFreeTierCaps = isDigestOverFreeTierCaps({
    hasPro,
    classroomCount: classrooms.length,
    studentCounts: classrooms.map((c) => c.member_count ?? 0),
  });
  // First-round guide funnel on Home: which onboarding step was on screen, and which was pressed.
  const nextStep = homeNextStep({ onboarding, shareCardShown });
  const nextStepShown = ready && !classroomsError && nextStep !== null && (!hasClasses || week.status !== 'loading');
  // With classes, Home's one Start button replaces the old "next step" strip; the full guide only shows before the first class.
  const onboardingCardShown = nextStepShown && !hasClasses;
  // One ask per screen. Yield only to an ask that is actually on screen: a hidden
  // next-step (teachers who already have a class) used to swallow the rail, so
  // the Teacher Pro offer never mounted and edu_pro_offer_* went to zero.
  const askSettled = ready && !classroomsError && (!hasClasses || week.status !== 'loading');
  const freeTeacher = !proLoading && pro.known && !hasProAccess(pro, nowMs);
  // No Pro ask while a class is live: the teacher is mid-lesson, and every
  // mid-class tap in the funnel died in the room (ur-audit 2026-11-17). Unknown
  // (null) fails open — a broken status check must never hide the offer.
  const liveGameRunning = useTeacherLiveGameRunning(hasClasses);
  const railAsk = pickHomeAsk({
    account: Boolean(accountBanner) || Boolean(alert),
    onboarding: onboardingCardShown,
    pro: freeTeacher && hasClasses && liveGameRunning !== true,
  });
  // The class's own week leads the offer (title and a link to its insight page); checkout stays the button.
  const insight =
    selectedClassroom && week.summary?.lastPlayedAt?.[selectedClassroom.id]
      ? {
          classroomId: selectedClassroom.id,
          className: selectedClassroom.name,
          weekGames: week.summary.weekGamesByClass?.[selectedClassroom.id],
        }
      : undefined;
  const proCard = askSettled && railAsk === 'pro' ? (
    <DashboardProOfferCard
      language={language}
      t={t}
      insight={insight}
      usage={{
        classroomCount: classrooms.length,
        studentCount: Math.max(0, ...classrooms.map((c) => c.member_count ?? 0)),
      }}
    />
  ) : null;
  // Desk checkout CTA for the realized-value moment: a free approved teacher
  // with at least one student joined. Defers to every other ask on Home (the
  // pickHomeAsk order above: account surfaces, the rail Pro offer) and never
  // shows mid-lesson — one Pro ask per screen.
  const realizedValue = classrooms.some((c) => (c.member_count ?? 0) > 0);
  const approvedTeacher = !!user && user.is_anonymous !== true && isTeacherProfile(profile);
  const workspaceProCard =
    askSettled && freeTeacher && realizedValue && liveGameRunning !== true && proCard === null && accountBanner === null && !alert ? (
      <TeacherWorkspaceProCard
        locale={language}
        className="w-full"
        isApprovedTeacher={approvedTeacher}
        classrooms={classrooms}
        isFreeTeacher={freeTeacher}
      />
    ) : null;
  const onboardingStep = onboarding.current ?? 'tryDemo';
  const guideShownStep = useRef<string | null>(null);
  const checklistStep =
    onboardingStep === 'createClass' ? 'create_classroom' : onboardingStep === 'shareCode' ? 'share_join_link' : 'start_live_class';
  useEffect(() => {
    const teacherId = user?.id;
    if (!onboardingCardShown || !teacherId || guideShownStep.current === onboardingStep) return;
    guideShownStep.current = onboardingStep;
    trackFirstRoundGuideShown({
      surface: 'home',
      locale: language,
      step: onboardingStep,
      teacherId,
    });
    captureTeacherOnboardingOpened({
      teacherId,
      classroomId: effectiveId || null,
      step: onboardingStep,
      surface: 'home',
      locale: language,
    });
    trackTeacherOnboardingStep({
      step: checklistStep,
      action: 'view',
      teacherId,
      classroomId: effectiveId || null,
    });
  }, [onboardingCardShown, onboardingStep, language, user?.id, effectiveId, checklistStep]);
  useEffect(() => {
    const teacherId = user?.id;
    if (!ready || !teacherId || !onboarding.complete) return;
    captureTeacherOnboardingCompletedIfOpened({
      teacherId,
      classroomId: effectiveId || null,
      step: onboardingStep,
      surface: 'home',
      locale: language,
    });
  }, [ready, onboarding.complete, user?.id, effectiveId, onboardingStep, language]);
  const onOnboardingStep = (step: HomeOnboardingStepId) => {
    const teacherId = user?.id;
    trackFirstRoundGuideClicked({
      surface: 'home',
      locale: language,
      step,
      ...(teacherId ? { teacherId } : {}),
      ...(effectiveId ? { classroomId: effectiveId } : {}),
    });
    if (!teacherId) return;
    trackTeacherOnboardingStep({
      step: step === 'createClass' ? 'create_classroom' : step === 'shareCode' ? 'share_join_link' : 'start_live_class',
      action: 'cta',
      teacherId,
      classroomId: effectiveId || null,
    });
  };
  const revealRef = useTeacherReveal<HTMLDivElement>(`${ready}-${hasClasses}-${Boolean(classroomsError)}`);
  const [reportsOpen, setReportsOpen] = useState(false);
  const showSessions = ready && !classroomsError && hasClasses && Boolean(effectiveId);
  const rawClassLanguage = selectedClassroom?.language;
  const classLanguage = isPackLanguage(rawClassLanguage) ? rawClassLanguage : isPackLanguage(language) ? language : 'en';
  const lessonProfile = classLessonProfile(lessons.lessons as unknown as RailLesson[], effectiveId);
  const lastPlayedIso = selectedClassroom ? week.summary?.lastPlayedAt[selectedClassroom.id] : undefined;
  const lastPlayedMs = lastPlayedIso ? Date.parse(lastPlayedIso) : null;
  const railReady = (!lessons.isLoading || lessonsCapped) && week.status !== 'loading';
  const loop = useHomeWeekLoop({
    classroomId: ready && hasClasses && !classroomsError ? effectiveId : '',
    fresh: !activation.progress.liveStarted && week.status !== 'loading' && !lastPlayedIso,
    lessons: lessons.lessons,
    lessonsReady: !lessons.isLoading || lessonsCapped,
    language,
    nowMs,
    t,
  });
  const assignLoopList = () => assign.openWith(loop.listId);

  const noStudentsYet = selectedClassroom?.member_count === 0;

  const greeting = firstName ? t(greetingKey(hour), { name: firstName }) : t('eduShell.home.greetNoName');

  return (
    <TeacherHomeView
      alert={alert ?? null}
      t={t}
      isRTL={isRTL}
      revealRef={revealRef}
      greeting={greeting}
      ready={ready}
      error={Boolean(classroomsError)}
      onRetry={() => void classroomsState.refresh?.()}
      hasClasses={hasClasses}
      welcome={!proLoading ? <TeacherHqWelcome welcomeKind={welcomeKind} grant={pro.grant} trialExpires={pro.trialExpires ?? pro.periodEnd} session={firstSession} /> : null}
      onboarding={
        <div className="flex min-w-0 flex-col gap-4">
          <HomeOnboardingCard
            onboarding={onboarding}
            hrefs={onboardingHrefs}
            onStepStart={onOnboardingStep}
            variant="full"
            t={t}
            secondary={<HomeOnboardingPractice language={language} t={t} />}
          />
          <HomeHowItWorks t={t} />
        </div>
      }
      desk={
        <>
          {hasClasses ? (
            <WaitingStudentsNudge
              classroomIds={classrooms.map((c) => c.id)}
              selectedId={effectiveId}
              language={language}
              t={t}
              fallback={<RepeatClassNudge classrooms={classrooms} selectedId={effectiveId} language={language} t={t} />}
            />
          ) : null}
          <div data-tm>
            <HomeHero
              classrooms={classrooms}
              selectedId={effectiveId}
              onSelect={setSelectedId}
              language={language}
              t={t}
              eyebrow={greeting}
              rehearse={effectiveId && !noStudentsYet ? <TryAsStudentLink classroomId={effectiveId} language={language} t={t} /> : <RehearseWithBotsButton classroomId={effectiveId || undefined} source="hq" language={language} t={t} withSeat label={t('eduShell.home.practice.cta')} className={HERO_SECONDARY_WRAP} buttonClassName={HERO_SECONDARY} />}
              newClassHref={newClassHref}
              classesHref={`/${language}/teacher/classroom`}
              capLabel={!proLoading && !hasPro ? t('eduShell.setup.capMeter', { count: classrooms.length, limit: FREE_TIER_LIMITS.classes }) : undefined}
              classLimit={!proLoading && !hasPro ? FREE_TIER_LIMITS.classes : null}
              meta={selectedClassroom ? (
                <HomeClassMeta
                  previewIds={studentPreview?.[selectedClassroom.id] ?? []}
                  memberCount={selectedClassroom.member_count ?? 0}
                  createdAt={selectedClassroom.created_at}
                  played={week.summary?.lastPlayedAt[selectedClassroom.id]}
                  pending={week.status === 'loading'}
                  failed={week.status === 'error'}
                  language={language}
                  nowMs={nowMs}
                  t={t}
                />
              ) : null}
              replay={loop.replay}
              joinGoal={selectedClassroom && shareCardShown ? <HomeJoinGoal key={selectedClassroom.id} classroom={selectedClassroom} /> : undefined}
            />
          </div>
          {selectedClassroom && noStudentsYet ? (
            // A class nobody has joined yet: its first lesson is the next step, so the ask sits under the hero. The
            // results link and the week challenge wait for students: with nobody in the class they have nothing to show.
            <div data-tm className="empty:hidden">
              <HomeNextLesson classroomId={selectedClassroom.id} memberCount={selectedClassroom.member_count} />
            </div>
          ) : null}
          {selectedClassroom && !noStudentsYet ? (
            <div data-tm>
              <HomeDeskBoard
                key={selectedClassroom.id}
                roster={rosterShown ? roster : null}
                memberCount={selectedClassroom.member_count ?? 0}
                onOpenResults={() => setReportsOpen(true)}
                readyLabel={loop.ready?.kind === 'counts' ? t('eduShell.home.loop.ready', { ready: loop.ready.ready, total: loop.ready.rated }) : null}
                readyEmpty={loop.ready?.kind === 'noResults' ? t('eduShell.home.loop.readyEmpty') : null}
                missed={loop.missed.length > 0 ? { count: loop.missed.length, onHomework: assignLoopList } : null}
                onAssign={assignLoopList}
                onAssignAll={assignLoopList}
                language={language}
                nowMs={nowMs}
                t={t}
              />
            </div>
          ) : null}
          {selectedClassroom ? <EndedCodeTriesNotice classroomId={selectedClassroom.id} pro={pro} /> : null}
          {selectedClassroom && !noStudentsYet ? (
            <div data-tm>
              <HomeWeekChallenge
                key={selectedClassroom.id}
                classroomId={selectedClassroom.id}
                classLanguage={classLanguage}
                lessons={lessons.lessons}
                preferredLessonId={loop.listId ?? null}
                resultsHref={resultsHref}
                onPickList={() => assign.openWith()}
                language={language}
                t={t}
              />
            </div>
          ) : null}
          {selectedClassroom && !noStudentsYet ? (
            <div data-tm className="empty:hidden">
              <HomeNextLesson classroomId={selectedClassroom.id} memberCount={selectedClassroom.member_count} />
            </div>
          ) : null}
          {selectedClassroom && !noStudentsYet ? (
            <ClassroomWeekPanel
              classroomIds={classrooms.map((c) => c.id)}
              focusId={selectedClassroom.id}
              focusName={selectedClassroom.name}
              language={language}
              t={t}
            />
          ) : null}
          {workspaceProCard && !noStudentsYet ? (
            <div data-tm className="empty:hidden">
              {workspaceProCard}
            </div>
          ) : null}
        </>
      }
      sessions={showSessions ? (
        <HomeSessionRail
          key={effectiveId}
          compact={!rosterShown}
          classroomId={effectiveId}
          languages={railLanguages(classLanguage, lessonProfile.languages)}
          gradeBand={lessonProfile.gradeBand}
          nowMs={nowMs}
          lastPlayedMs={lastPlayedMs}
          ready={railReady}
          locale={language}
          t={t}
        />
      ) : null}
      accountBanner={accountBanner}
      proCard={noStudentsYet ? null : proCard}
      supplies={!noStudentsYet}
      feedback
      footer={selectedClassroom && !hasPro && !noStudentsYet ? (
        <>
          <div data-testid="dashboard-student-cap-meters">
            <StudentCapMeter key={selectedClassroom.id} classroomName={classrooms.length > 1 ? selectedClassroom.name : undefined} studentCount={selectedClassroom.member_count ?? 0} source="dashboard" />
          </div>
          <AssignmentCapMeter key={selectedClassroom.id} classroomId={selectedClassroom.id} classroomName={classrooms.length > 1 ? selectedClassroom.name : undefined} source="dashboard" />
        </>
      ) : null}
    >
      {selectedClassroom ? (
        <HomeReportsDialog
          classroom={selectedClassroom}
          open={reportsOpen}
          onOpenChange={setReportsOpen}
          overFreeTierCaps={overFreeTierCaps}
          resultsHref={resultsHref}
          t={t}
        />
      ) : null}
      <HomeReviewDialog open={lessonsOpen} onOpenChange={setLessonsOpen} reviewWords={deepLink.reviewWords} t={t} />

      {effectiveId ? (
        <AssignmentCreator
          classroomId={effectiveId}
          initialLessonId={assign.lessonId}
          isOpen={assign.open}
          onClose={assign.close}
          onComplete={assign.close}
        />
      ) : null}
    </TeacherHomeView>
  );
}
