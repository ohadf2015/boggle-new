'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigation } from '@/contexts/NavigationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { teacherEducationNav } from '@/components/education/shell/navItems';
import { TV_STAGE_ZOOM_CLASS } from '@/components/education/lobby/tvStageScale';
import { QuickLaunchStage } from '@/components/teacher/hq/QuickLaunchStage';
import { ClassroomGameLobby } from '@/components/education/ClassroomGameLobby';
import { ClassroomGameLoadingShell } from './ClassroomGameLoadingShell';
import { QuickLaunchProvisioner, type QuickLaunchReady } from '@/components/education/lobby/QuickLaunchProvisioner';
import { ClassroomGuestDemo } from '@/components/education/ClassroomGuestDemo';
import { TeacherGate } from '@/components/education/TeacherGate';
import {
  QUICK_LAUNCH_FLOW,
  clearQuickLaunchIntent,
  readQuickLaunchIntent,
} from '@/components/teacher/dashboard/quickLaunchIntent';
import { CEFR_LEVELS, type CefrLevel } from '@/lib/education/eslCefrDemo';
import { parseHostMinutes, parseHostMode } from '@/lib/education/teacherHostHref';
import { QUICK_PRESENTATION_FLOW } from '@/components/education/lobby/quickLaunchProvision';
import { REHEARSE_ENTRY_PARAM } from '@/lib/education/rehearsal';
import { trackRepeatClassOpenedFromUrl } from '@/lib/education/repeatClassTelemetry';
import { trackClassLinkOpenedFromUrl } from '@/lib/education/classLinkTelemetry';
import { parseQuizQuestions, parseQuizSeconds, parseSessionPack, parseSessionPreset } from '@/components/education/lobby/sessionRunParams';
import { cn } from '@/lib/utils';
import { LIVE_SURFACE_PREVIEW_KINDS, type LiveSurfacePreviewKind } from './previewKinds';

/**
 * DEV-ONLY: `?preview=podium|projector|waiting` renders the live classroom surfaces
 * with fabricated data (see LiveSurfacePreview). `null` in production, so the
 * lazy chunk is never referenced there.
 */
const LiveSurfacePreview =
  process.env.NODE_ENV !== 'production'
    ? dynamic(() => import('./LiveSurfacePreview'), { ssr: false })
    : null;

function previewKind(value: string | null | undefined): LiveSurfacePreviewKind | null {
  return (LIVE_SURFACE_PREVIEW_KINDS as readonly string[]).includes(value ?? '') ? (value as LiveSurfacePreviewKind) : null;
}

/**
 * ClassroomGameInner
 *
 * Education-specific multiplayer game that:
 * - Uses vocabulary from teacher's lessons (optional pre-selection via URL)
 * - Auto-populates with classroom roster
 * - Syncs progress to student records post-game
 * - Sits in the teacher shell (top bar on phones, sidebar on desktop)
 *
 * lessonId is optional — when omitted, the lobby lets the teacher pick lessons.
 */
// Query contract (the only params this lobby reads): classroomId+lessonId preselect, mode+minutes+questions+seconds shape the round, pack+preset run a session, cefr picks an ESL list, flow=quickLaunch|quick|repeatLast; junk values are dropped.
function ClassroomGameInner() {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRTL = language === 'he';

  const [isChecking, setIsChecking] = useState(true);

  // Optional lesson ID from URL params (pre-selects a lesson in the lobby)
  const lessonId = searchParams?.get('lessonId') || '';
  const classroomIdParam = searchParams?.get('classroomId') || '';
  // 'repeatLast' (dashboard Repeat-last hero) prefills the whole last setup.
  const flow = searchParams?.get('flow') || '';
  const rehearseEntry = searchParams?.get(REHEARSE_ENTRY_PARAM) || undefined;
  // ?cefr=A1|A2|B1 — the ESL page demo's "Run this list with the class" CTA.
  // Validated here so a junk param falls through to the plain lobby.
  const cefrParam = searchParams?.get('cefr') || '';
  const cefrLevel = (CEFR_LEVELS as readonly string[]).includes(cefrParam)
    ? (cefrParam as CefrLevel)
    : undefined;
  // `?mode=` / `?minutes=` from Teacher Home and the onboarding demo; junk values are ignored.
  const initialMode = parseHostMode(searchParams?.get('mode')) ?? undefined;
  const initialMinutes = parseHostMinutes(searchParams?.get('minutes')) ?? undefined;
  // "Run this" on a ready-to-run session; junk values are dropped.
  const sessionPack = parseSessionPack(searchParams?.get('pack'));
  const initialPreset = parseSessionPreset(searchParams?.get('preset'));
  const initialQuestions = parseQuizQuestions(searchParams?.get('questions'));
  const initialSeconds = parseQuizSeconds(searchParams?.get('seconds'));

  // One-tap launches (Teacher HQ, Rehearse, list "Play live") read their intent ONCE, at mount;
  // provisioning then swaps the URL for `?flow=quick&…`, so a reload opens the decided lobby, never a second class or list.
  const [quickLaunchIntent] = useState(() => (flow === QUICK_LAUNCH_FLOW ? readQuickLaunchIntent() : null));
  const [provisionAbandoned, setProvisionAbandoned] = useState(false);
  const openFullSetup = useCallback(() => {
    clearQuickLaunchIntent();
    setProvisionAbandoned(true);
  }, []);
  const provisioning = flow === QUICK_LAUNCH_FLOW && !!quickLaunchIntent && !provisionAbandoned;
  const onQuickLaunchReady = useCallback(
    ({ classroomId, lessonId, mode }: QuickLaunchReady) => {
      clearQuickLaunchIntent();
      const query = new URLSearchParams({ flow: QUICK_PRESENTATION_FLOW, classroomId, lessonId, mode });
      if (rehearseEntry) query.set(REHEARSE_ENTRY_PARAM, rehearseEntry);
      router.replace(`/${language}/education/classroom-game?${query.toString()}`);
    },
    [router, language, rehearseEntry]
  );

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace(teacherAccessHref(language, `${window.location.pathname}${window.location.search}`));
      return;
    }

    setIsChecking(false);
  }, [user, authLoading, router, language]);

  // Only reachable inside <TeacherGate>, so the caller is always a teacher who
  // came from the dashboard's GO LIVE. `/education` is the marketing landing.
  const handleBack = useCallback(() => {
    router.push(`/${language}/teacher`);
  }, [router, language]);

  /**
   * Lock the body while the lobby is up.
   *
   * `<body>` carries `.screen-fit` (overflow-y:auto) app-wide, and this route
   * also server-renders its SEO block and the schools CTA BELOW the client
   * tree — 768px of it — so the shell being `h-dvh` is not enough on its own:
   * the page still scrolls the lobby out from under the teacher. This is the
   * same `.screen-fit-locked` mechanism the multiplayer view uses, and it
   * leaves the crawler-facing copy in the DOM untouched.
   *
   * The cleanup is not optional: without it, BACK to /education leaves every
   * later screen unable to scroll.
   */
  const { setIsInGame, registerHeaderAudioControl } = useNavigation();
  useEffect(() => {
    setIsInGame(true);
    return () => setIsInGame(false);
  }, [setIsInGame]);
  // Setting up a game is not gameplay: keep the floating in-game mute button off
  // the teacher shell, where it sat on top of the class picker.
  useEffect(() => registerHeaderAudioControl(), [registerHeaderAudioControl]);
  // Opened from the "same class, same time" or "class link" email: counted once per page load.
  useEffect(() => {
    if (!searchParams) return;
    const search = new URLSearchParams(searchParams.toString());
    if (!trackRepeatClassOpenedFromUrl(search)) trackClassLinkOpenedFromUrl(search, 'game');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per landing, not per param change
  }, []);

  if (isChecking || authLoading) {
    if (flow === QUICK_LAUNCH_FLOW) return <QuickLaunchStage />;
    return <ClassroomGameLoadingShell />;
  }

  return (
    /* The lobby locks: the shell is exactly one viewport tall and hides its
       overflow, and the ONE region that scrolls is inside ClassroomLobbyShell.
       `<body>` carries `.screen-fit` (overflow-y:auto) app-wide, so a screen
       that must not scroll has to contain itself. */
    /* `shrink-0` is load-bearing: the app shell wraps this route in a
       `flex-1 flex flex-col min-h-0` column, and a flex child defaults to
       shrink:1 — so `h-dvh` alone collapsed the whole lobby to 160px and
       `overflow-hidden` clipped the mode picker to a two-pixel sliver. */
    /* The teacher area's own chrome (phone top bar, desktop sidebar), so starting a game
       is not a trip to a different app. The phone tab bar stays off: the lobby's bottom
       panel holds Start a game there. contentClassName hands scrolling to the lobby. */
    <EducationShell
      nav={teacherEducationNav(language)}
      tabs={false}
      className={cn('shrink-0', isRTL && 'rtl')}
      contentClassName="flex flex-col overflow-hidden [scrollbar-gutter:auto]"
      scrollRegionLabel={t('education.classroomGame.title')}
    >

      {/* TV_STAGE_ZOOM_CLASS: on a 1920/2560 wall the whole launch column
          scales up together (CSS zoom), instead of an 880px card lost on the
          wall. Laptops are untouched — see tvStageScale. */}
      <main className={cn('relative flex min-h-0 flex-1 w-full max-w-7xl mx-auto flex-col overflow-hidden px-3 py-2 sm:px-6 sm:py-3', TV_STAGE_ZOOM_CLASS)}>
        {provisioning && quickLaunchIntent ? (
          <QuickLaunchProvisioner intent={quickLaunchIntent} onReady={onQuickLaunchReady} onOpenFullSetup={openFullSetup} />
        ) : (
          <ClassroomGameLobby
            initialLessonId={lessonId}
            initialClassroomId={classroomIdParam || undefined}
            initialFlow={flow}
            cefrLevel={cefrLevel}
            initialMode={initialMode}
            initialMinutes={initialMinutes}
            quick={flow === QUICK_PRESENTATION_FLOW}
            rehearseEntry={rehearseEntry}
            sessionPack={sessionPack}
            initialPreset={initialPreset}
            initialQuestions={initialQuestions}
            initialSeconds={initialSeconds}
            onBack={handleBack}
          />
        )}
      </main>
    </EducationShell>
  );
}

function teacherAccessHref(locale: string, from: string): string {
  return `/${locale}/education/access?from=${encodeURIComponent(from)}`;
}

/** A link that names a class is a teacher's own (an email, a calendar event): sign in and come straight back to it. */
function SignInToClassGame() {
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  useEffect(() => {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(teacherAccessHref(language, `${pathname ?? `/${language}/education/classroom-game`}${search}`));
  }, [router, pathname, language]);
  return <ClassroomGameLoadingShell />;
}

/**
 * Guests land here from NoAccountCta ("Play now — no sign-up"). TeacherGate
 * would bounce them to the access signup wall — a signup wall behind a
 * no-signup promise — so they get the class-code join instead. Signed-in
 * teachers keep the gated lobby below.
 */
export default function ClassroomGamePage() {
  const { user, loading } = useAuth();
  const searchParams = useSearchParams();
  const preview = previewKind(searchParams?.get('preview'));

  // Fabricated data only, so it runs ahead of the auth wall (dev builds only).
  if (LiveSurfacePreview && preview) {
    return <LiveSurfacePreview kind={preview} />;
  }

  if (loading) {
    if (searchParams?.get('flow') === QUICK_LAUNCH_FLOW) return <QuickLaunchStage />;
    return <ClassroomGameLoadingShell />;
  }

  // `isAuthenticated` also needs the profile, which lands after the user: a signed-in teacher is not a guest.
  if (!user) {
    return searchParams?.get('classroomId') ? <SignInToClassGame /> : <ClassroomGuestDemo />;
  }

  return (
    <TeacherGate loadingFallback={<ClassroomGameLoadingShell />}>
      <ClassroomGameInner />
    </TeacherGate>
  );
}
