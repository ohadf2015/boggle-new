'use client';

import { useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { GRANT_POLL_INTERVAL_MS, GRANT_POLL_MAX_TRIES, isCheckoutSuccessSearch } from '@/lib/education/checkoutReturn';
import { readTeacherPlanAccess } from '@/lib/education/teacherPlanRule';

const TeacherTeaser = dynamic(() => import('@/components/teacher/teaser/TeacherTeaser').then((mod) => mod.TeacherTeaser), { ssr: false });
const TeacherTeaserOpening = dynamic(() => import('@/components/teacher/teaser/TeacherTeaser').then((mod) => mod.TeacherTeaserOpening), { ssr: false });

/** A status read slower than this lets the teacher in: the server still refuses what needs a card. */
export const PLAN_WAIT_MS = 5000;
/** The return banner stops polling and offers a retry after this; the page behind it goes back to normal. */
const OPENING_MS = GRANT_POLL_INTERVAL_MS * (GRANT_POLL_MAX_TRIES + 2);
const REMEMBER_PREFIX = 'lexiclash.teacher_plan:';

/** Last answer on this device, so a teacher with a plan never waits for the status read. */
function rememberedOpen(userId: string | null): boolean {
  if (!userId || typeof window === 'undefined') return false;
  try {
    const plan = readTeacherPlanAccess(window.localStorage.getItem(REMEMBER_PREFIX + userId));
    return plan === 'pro' || plan === 'kept_free';
  } catch {
    return false;
  }
}

/**
 * The card trial gate, inside the role gate. A teacher with no plan gets the teaser on
 * Teacher Home (`mode="teaser"`) and is sent there from every other teacher screen.
 *
 * It fails open: an unknown plan, a failed read or a slow one shows the page. And a page that
 * was opened on a real answer stays open, so a trial that ends mid-lesson never wipes the screen.
 */
export function TeacherPlanGate({ userId, mode, fallback, children }: {
  userId: string | null;
  mode: 'teaser' | 'home';
  fallback: ReactNode;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const router = useRouter();
  const { planAccess, loading, known } = useTeacherPro({ peek: true });
  const [remembered] = useState(() => rememberedOpen(userId));
  const [timedOut, setTimedOut] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [returning, setReturning] = useState(() => typeof window !== 'undefined' && isCheckoutSuccessSearch(window.location.search));
  const needsCard = planAccess === 'needs_card' && !confirmed;
  const opened = !loading && planAccess !== 'needs_card';

  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setTimedOut(true), PLAN_WAIT_MS);
    return () => window.clearTimeout(id);
  }, [loading]);

  useEffect(() => {
    if (!returning) return;
    const id = window.setTimeout(() => setReturning(false), OPENING_MS);
    return () => window.clearTimeout(id);
  }, [returning]);

  useEffect(() => {
    if (opened && known) setConfirmed(true);
  }, [opened, known]);

  useEffect(() => {
    if (!userId || !planAccess) return;
    try {
      window.localStorage.setItem(REMEMBER_PREFIX + userId, planAccess);
    } catch {
      /* private mode: the next visit waits for the read */
    }
  }, [userId, planAccess]);

  const sendHome = needsCard && mode === 'home';
  useEffect(() => {
    if (sendHome) router.replace(`/${language}/teacher${returning ? window.location.search : ''}`);
  }, [sendHome, router, language, returning]);

  if (needsCard) {
    if (mode === 'home') return <>{fallback}</>;
    return returning ? <TeacherTeaserOpening /> : <TeacherTeaser />;
  }
  if (loading && !confirmed && !remembered && !timedOut) return <>{fallback}</>;
  return <>{children}</>;
}
