import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { hasAuthSessionCookie } from '@/lib/education/signedInJoin';
import type { HostCreateRefusal } from '@/app/[locale]/multiplayer/hostCreateRefusal';

export const TEACHER_ROOM_WAIT_MS = 15_000;

/** The server or the page could not tell who this is, although a sign-in is saved here. */
const SIGN_IN_CHECK_REASONS = new Set(['AUTH_REQUIRED', 'AUTH_UNVERIFIED', 'PLAYER_USERNAME_TAKEN']);
const NO_ANSWER_REASONS = new Set(['timeout', 'not_connected']);

export type TeacherRoomTrouble = 'signed-out' | 'sign-in-check' | 'no-answer';

// Supabase removes this cookie when a session is over and keeps it when only the refresh failed.
const signInIsSaved = (): boolean => hasAuthSessionCookie(document.cookie.split('; ').map((c) => c.split('=')[0]));

/** Why a teacher is still looking at "Opening your room…", or null while that is a fair thing to show. */
export function useTeacherRoomTrouble(isHost: boolean, refusal: HostCreateRefusal | null): TeacherRoomTrouble | null {
  const { user, loading, isSupabaseEnabled } = useAuth();
  const waiting = isHost && !refusal;
  const [waitedOut, setWaitedOut] = useState(false);

  useEffect(() => {
    setWaitedOut(false);
    if (!waiting) return undefined;
    const timer = setTimeout(() => setWaitedOut(true), TEACHER_ROOM_WAIT_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  if (!isHost) return null;
  const unknownUser = isSupabaseEnabled && !user;
  if (unknownUser && (!loading || waitedOut) && !signInIsSaved()) return 'signed-out';
  if ((unknownUser && waitedOut) || (refusal && SIGN_IN_CHECK_REASONS.has(refusal.reason))) return 'sign-in-check';
  if (waitedOut || (refusal && NO_ANSWER_REASONS.has(refusal.reason))) return 'no-answer';
  return null;
}
