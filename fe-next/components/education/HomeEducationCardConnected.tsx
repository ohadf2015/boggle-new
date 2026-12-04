'use client';

import { useEffect, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '@/contexts/AuthContext';
import { hasSupabaseSession } from '@/utils/onboardingStorage';
import { useIsGuest } from '@/hooks/useIsGuest';
import { useTeacherAccess } from '@/lib/education/useTeacherAccess';
import { useStudentClassroom } from '@/hooks/useStudentClassroom';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { HomeEducationCard } from './HomeEducationCard';
import { noTeacherBar } from '@/components/home-preview/teacherBarHint';

// Teacher-only; a static import would pull the Supabase client into the landing bundle.
const TeacherClassEntryCard = dynamic(() => import('./TeacherClassEntryCard').then((m) => m.TeacherClassEntryCard), {
  ssr: false,
});

/**
 * Decides whether the homepage should surface an education entry point, and for
 * which role. A user "has education access" if they're an approved teacher/admin
 * OR they've been added to a classroom as a student. Teacher takes precedence —
 * an approved teacher who also sits in a class still lands on the teacher
 * dashboard.
 *
 * The role split is deliberate for load reasons: the teacher branch is gated on
 * the cheap profile signal (user_role / is_admin — already in auth context) so
 * the trial fetch (an API route with a server auth round-trip) only fires for
 * actual teachers, never for the whole authed user base. `user_role` defaults to
 * 'student' for everyone, so enrolment can't be read off the profile — only a
 * classroom-membership lookup proves a student was added, and that lookup is a
 * single indexed client-side point read.
 *
 * Guests and unenrolled players always see the promo — education stays on the
 * homepage every visit, not a one-shot that vanishes after the first paint.
 */
const noopSubscribe = () => () => {};

/**
 * `slot` lets the returning home split the entry by role: teachers get a big card
 * at the TOP (their class is why they came), everyone else keeps the slim strip
 * after the modes. Without a slot, the old single-strip behaviour is kept.
 */
export type HomeEducationSlot = 'top' | 'bottom';

export function HomeEducationCardConnected({ slot }: { slot?: HomeEducationSlot } = {}) {
  const { isAuthenticated, isTeacher, isAdmin, loading, profile } = useAuth();
  const isGuest = useIsGuest(isAuthenticated);
  // Auth has answered (signed out, or signed in with a profile) and this account gets no class bar:
  // drop the bar-sized room the poster held for it (teacherBarHint).
  const noBar = slot === 'top' && !loading && (!isAuthenticated || !!profile) && !isTeacher && !isAdmin;
  useEffect(() => {
    if (noBar) noTeacherBar();
  }, [noBar]);
  // false on the server and during hydration (no storage there), so the server
  // HTML and the first client render agree; the real value lands right after.
  const noStoredSession = useSyncExternalStore(noopSubscribe, () => !hasSupabaseSession(), () => false);

  if (isTeacher || isAdmin) {
    if (slot === 'bottom') return null;
    return slot === 'top' ? <TeacherTopCard /> : <TeacherHomeCard />;
  }
  if (slot === 'top') return null;
  // Guests get the promo but no classroom lookup — there is no session to look up.
  if (isGuest) return <EducationPromoCard />;
  // Neither a guest nor authed yet = auth still resolving. On the homepage that can
  // last until the first tap (DeferredAuthProvider keeps gotrue off the landing
  // trace), so a visitor with NO stored session is already known to be a guest:
  // show the promo now. Anyone holding a session waits, rather than flashing the
  // guest promo at a signed-in teacher (pitfall Class 1).
  if (!isAuthenticated) return noStoredSession ? <EducationPromoCard /> : null;
  return <StudentHomeCard />;
}

/** Teacher/admin: render immediately from the profile signal; the trial pill
 * fills in once the countdown resolves (no loading gate — the card is useful
 * without it). */
function TeacherHomeCard() {
  const { trial, trialWaiting } = useTeacherAccess();
  // Waiting for the first class game: no countdown and no "trial ended" pill.
  return <HomeEducationCard role="teacher" trial={trialWaiting ? null : trial} />;
}

/** Teacher/admin at the top of home: the prominent class entry. */
function TeacherTopCard() {
  const { trial, trialWaiting } = useTeacherAccess();
  return <TeacherClassEntryCard trial={trialWaiting ? null : trial} />;
}

/** Non-teacher authed user: show the card only once we've confirmed a classroom
 * membership. Nothing renders (pessimistic default, pitfall Class 1) while the
 * lookup is in flight or when the user isn't enrolled. Unenrolled players fall
 * through to the always-on promo. */
function StudentHomeCard() {
  const { classroomId, classroom, isLoading } = useStudentClassroom();
  if (isLoading) return null;
  if (!classroomId) return <EducationPromoCard />;
  return <HomeEducationCard role="student" classroomName={classroom?.name ?? null} />;
}

/** Always-on pitch for everyone education has never enrolled: guests and
 * unenrolled players. Shown on every homepage visit, at every width, so teachers
 * and students can find classroom mode without having seen it "once" in a
 * previous session. `order-last` keeps it after the player's hub instead of above
 * their greeting. Hidden inside CrazyGames (a CONFIRMED CrazyGames env only, same
 * rule as FreshClassrooms) so the embed never links off-platform. */
function EducationPromoCard() {
  const { isOnCrazyGamesPlatform, isLoading } = useCrazyGames();
  if (isOnCrazyGamesPlatform && !isLoading) return null;
  return (
    <div className="order-last">
      <HomeEducationCard role="promo" />
    </div>
  );
}
