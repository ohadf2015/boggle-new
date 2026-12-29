/** Teacher Home: the class desk, one ask at a time, then ready-to-run sessions. */
'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useClassrooms } from '@/hooks/useClassroom';
import { useClassStudentPreview } from '@/hooks/useClassStudentPreview';
import { useTeacherActivationProgress } from '@/hooks/useTeacherActivationProgress';
import { useTeacherDashboardDeepLink } from '@/hooks/useTeacherDashboardDeepLink';
import { useTeacherLiveGameRunning } from '@/hooks/useTeacherLiveGameRunning';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useTeacherWeekStats } from '@/hooks/useTeacherWeekStats';
import { useTrialFirstSession } from '@/hooks/useTrialFirstSession';
import { isFirstRunComplete } from '@/lib/education/homeOnboarding';
import { classLessonProfile, railLanguages, type RailLesson } from '@/lib/education/homeSessionRail';
import { hasProAccess, isDigestOverFreeTierCaps } from '@/lib/education/teacherPlanGate';
import { teacherResultsHref } from '@/lib/education/teacherResultsHref';
import { trackEduTeacherDashboardViewed } from '@/lib/education/telemetry';
import { isPackLanguage } from '@/lib/education/themedPacks';
import { AssignmentCapMeter } from './AssignmentCapMeter';
import { DashboardProOfferCard } from './home/DashboardProOfferCard';
import { greetingName } from './home/greetingName';
import { HomeClassDesk } from './home/HomeClassDesk';
import { HomeReportsDialog, HomeReviewDialog } from './home/HomeDialogs';
import { HomeHowItWorks } from './home/HomeHowItWorks';
import { HomeOnboardingCard } from './home/HomeOnboardingCard';
import { HomeOnboardingPractice } from './home/HomeOnboardingPractice';
import { useHomeRoster } from './home/HomeRosterLive';
import { HomeSessionRail } from './home/HomeSessionRail';
import { TeacherHomeView } from './home/TeacherHomeView';
import { useAssignCreator } from './home/useAssignCreator';
import { useCheckoutReturn } from './home/useCheckoutReturn';
import { useFirstRunFunnel } from './home/useFirstRunFunnel';
import { useHomeLessons } from './home/useHomeLessons';
import { useHomeWeekLoop } from './home/useHomeWeekLoop';
import { useTeacherReveal } from './motion/useTeacherReveal';
import { StudentCapMeter } from './StudentCapMeter';
import { TeacherHqWelcome } from './TeacherHqWelcome';

// Only needed once a teacher opens "create assignment" (click or ?assign=1 deep link), never on first paint.
// Imports the barrel (not the file directly) so existing tests' `vi.mock('.../assignments', ...)` still intercepts it.
const AssignmentCreator = dynamic(() => import('./assignments').then((m) => m.AssignmentCreator), { ssr: false });

export interface TeacherDashboardProps {
  /** Account-state strip for a teacher already on (or just off) a Pro trial: days left / renew. */
  banner?: ReactNode;
  /** Billing trouble on a paid plan (declined renewal). Sits right under the greeting, above the desk, with or without classes. */
  alert?: ReactNode;
  /** Takes the alert's place when there is no billing trouble. */
  winback?: ReactNode;
}

type T = (key: string, params?: Record<string, string | number>) => string;

const NO_CLASSES: never[] = [];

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
  const [nowMs] = useState(() => Date.now());

  const classroomsState = useClassrooms();
  const classrooms = classroomsState.classrooms ?? NO_CLASSES;
  const classroomsLoading = classroomsState.isLoading === true;
  const classroomsError = Boolean(classroomsState.error);
  const classroomsReady = !classroomsLoading && !classroomsError;
  const hasClasses = classrooms.length > 0;
  const studentCounts = classrooms.map((c) => c.member_count ?? 0);
  const studentCount = studentCounts.reduce((sum, n) => sum + n, 0);

  const pro = useTeacherPro();
  const { progress: activation, ready: activationReady } = useTeacherActivationProgress();
  const week = useTeacherWeekStats(classrooms, classroomsReady, language);
  const gamesPlayed = Object.keys(week.summary?.lastPlayedAt ?? {}).length;
  const studentPreview = useClassStudentPreview(classrooms, classroomsReady);
  const lessons = useHomeLessons();

  // The teacher's pick, then the link's, then the first class: resolved in one pass so the desk never swaps class after paint.
  const [selectedId, setSelectedId] = useState('');
  const requestedId = searchParams?.get('classroomId');
  const classroom =
    classrooms.find((c) => c.id === selectedId) ??
    classrooms.find((c) => c.id === requestedId) ??
    classrooms[0] ??
    null;
  const classroomId = classroom?.id ?? '';
  const classIsEmpty = classroom?.member_count === 0;

  const ready = !classroomsLoading && activationReady;
  /** Home is showing real classes (or none), not a skeleton or the load error. */
  const settled = ready && !classroomsError;
  const deskShown = settled && hasClasses;

  const assign = useAssignCreator(deepLink.openAssignment, language);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(() => deepLink.reviewWords.length > 0);
  const welcomeKind = useCheckoutReturn(searchParams?.get('checkout') === 'success', pro);
  const revealRef = useTeacherReveal<HTMLDivElement>(`${ready}-${hasClasses}-${classroomsError}`);

  const firstSession = useTrialFirstSession({
    teacherId: user?.id,
    locale: language,
    status: pro.status,
    known: pro.known,
    loading: pro.loading || classroomsLoading,
    classrooms,
    classroomsReady,
    liveStarted: activation.liveStarted,
    gamesPlayed,
    classroomId: classroomId || null,
    assignmentRefreshKey: assign.open ? 'open' : 'closed',
    onOpenAssignment: () => assign.openWith(),
  });

  // Sent once both sources resolve: "0 classrooms" mid-load is a false zero.
  const viewTracked = useRef(false);
  useEffect(() => {
    if (classroomsLoading || pro.loading || viewTracked.current) return;
    viewTracked.current = true;
    trackEduTeacherDashboardViewed({ classroomCount: classrooms.length, studentCount, hasPro: pro.hasPro });
  }, [classroomsLoading, pro.loading, pro.hasPro, classrooms.length, studentCount]);

  const { onGuideStart } = useFirstRunFunnel({
    guideShown: settled && !hasClasses,
    complete: ready && isFirstRunComplete({
      classroomCount: classrooms.length,
      studentCount,
      inviteCopied: activation.inviteCopied,
      liveStarted: activation.liveStarted,
      gamesPlayed,
    }),
    teacherId: user?.id,
    classroomId: classroomId || null,
    locale: language,
  });

  const rosterShown = pro.hasPro && (classroom?.member_count ?? 0) > 0;
  const roster = useHomeRoster(rosterShown ? classroomId : '', nowMs);
  const lastPlayedIso = week.summary?.lastPlayedAt[classroomId];
  const loop = useHomeWeekLoop({
    classroomId: deskShown ? classroomId : '',
    fresh: !activation.liveStarted && week.status !== 'loading' && !lastPlayedIso,
    lessons: lessons.lessons,
    lessonsReady: lessons.ready,
    language,
    nowMs,
    t,
  });

  // One ask per screen: the Pro offer yields to an account strip or alert, and never shows mid-lesson, when a tap
  // never converts (ur-audit 2026-11-17). An unknown live status (null) fails open, so a broken check can't hide it.
  const alert = accountAlert ?? winback ?? null;
  const accountBanner = hasClasses ? (banner ?? null) : null;
  const liveGameRunning = useTeacherLiveGameRunning(hasClasses);
  const onFreePlan = !pro.loading && pro.known && !hasProAccess(pro, nowMs);
  const proOfferShown =
    deskShown && week.status !== 'loading' && !classIsEmpty && onFreePlan && liveGameRunning !== true && !accountBanner && !alert;

  const classLanguage = [classroom?.language, language].find(isPackLanguage) ?? 'en';
  const lessonProfile = classLessonProfile(lessons.lessons as unknown as RailLesson[], classroomId);
  const newClassHref = `/${language}/teacher/classroom/new`;
  const resultsHref = teacherResultsHref(language, classroomId);
  const firstName = greetingName(profile?.display_name);
  const greeting = firstName ? t(greetingKey(new Date(nowMs).getHours()), { name: firstName }) : t('eduShell.home.greetNoName');

  return (
    <TeacherHomeView
      t={t}
      isRTL={language === 'he'}
      revealRef={revealRef}
      greeting={greeting}
      ready={ready}
      error={classroomsError}
      onRetry={() => void classroomsState.refresh?.()}
      hasClasses={hasClasses}
      welcome={pro.loading ? null : <TeacherHqWelcome welcomeKind={welcomeKind} grant={pro.grant} trialExpires={pro.trialExpires ?? pro.periodEnd} session={firstSession} />}
      alert={alert}
      accountBanner={accountBanner}
      onboarding={
        <div className="flex min-w-0 flex-col gap-4">
          <HomeOnboardingCard href={newClassHref} onStart={onGuideStart} t={t} secondary={<HomeOnboardingPractice language={language} t={t} />} />
          <HomeHowItWorks t={t} />
        </div>
      }
      desk={classroom ? (
        <HomeClassDesk
          classrooms={classrooms}
          classroom={classroom}
          onSelect={setSelectedId}
          pro={pro}
          week={week}
          loop={loop}
          studentPreview={studentPreview}
          roster={rosterShown ? roster : null}
          lessons={lessons.lessons}
          classLanguage={classLanguage}
          newClassHref={newClassHref}
          resultsHref={resultsHref}
          onOpenResults={() => setReportsOpen(true)}
          onAssign={assign.openWith}
          greeting={greeting}
          language={language}
          nowMs={nowMs}
          t={t}
        />
      ) : null}
      proCard={proOfferShown ? (
        <DashboardProOfferCard
          language={language}
          t={t}
          // The class's own week leads the offer, with a link to its insight page; checkout stays the button.
          insight={classroom && lastPlayedIso ? {
            classroomId,
            className: classroom.name,
            weekGames: week.summary?.weekGamesByClass?.[classroomId],
          } : undefined}
          usage={{ classroomCount: classrooms.length, studentCount: Math.max(0, ...studentCounts) }}
        />
      ) : null}
      sessions={deskShown ? (
        <HomeSessionRail
          key={classroomId}
          compact={!rosterShown}
          classroomId={classroomId}
          languages={railLanguages(classLanguage, lessonProfile.languages)}
          gradeBand={lessonProfile.gradeBand}
          nowMs={nowMs}
          lastPlayedMs={lastPlayedIso ? Date.parse(lastPlayedIso) : null}
          ready={lessons.ready && week.status !== 'loading'}
          locale={language}
          t={t}
        />
      ) : null}
      supplies={!classIsEmpty}
      feedback
      footer={classroom && !pro.hasPro && !classIsEmpty ? (
        <>
          <div data-testid="dashboard-student-cap-meters">
            <StudentCapMeter key={classroomId} classroomName={classrooms.length > 1 ? classroom.name : undefined} studentCount={classroom.member_count ?? 0} source="dashboard" />
          </div>
          <AssignmentCapMeter key={classroomId} classroomId={classroomId} classroomName={classrooms.length > 1 ? classroom.name : undefined} source="dashboard" />
        </>
      ) : null}
    >
      <HomeReviewDialog open={reviewOpen} onOpenChange={setReviewOpen} reviewWords={deepLink.reviewWords} t={t} />
      {classroom ? (
        <>
          <HomeReportsDialog
            classroom={classroom}
            open={reportsOpen}
            onOpenChange={setReportsOpen}
            overFreeTierCaps={isDigestOverFreeTierCaps({ hasPro: pro.hasPro, classroomCount: classrooms.length, studentCounts })}
            resultsHref={resultsHref}
            t={t}
          />
          <AssignmentCreator classroomId={classroomId} initialLessonId={assign.lessonId} isOpen={assign.open} onClose={assign.close} onComplete={assign.close} />
        </>
      ) : null}
    </TeacherHomeView>
  );
}
