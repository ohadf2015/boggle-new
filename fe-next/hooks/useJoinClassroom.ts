'use client';

import { useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/utils/supabase/client';
import { waitForProfile } from '@/lib/education/guestStudent';
import { signInGuestWithRetry, type GuestSignInWait } from '@/lib/education/guestSignInRetry';
import { runGuestJoinPreflight } from '@/lib/education/joinGuestPreflight';
import logger from '@/utils/logger';

/**
 * Why `code` exists alongside `error`: the route's failure prose is written on the
 * server, in English, and is not translatable at the point it reaches a student. The
 * caller needs something stable to branch on — the same shape the class-limit path
 * already uses (`CLASS_LIMIT_REACHED` in `ClassroomManager`). `error` stays for logs
 * and for the generic fallback; it is not fit to render on its own.
 */
export type JoinClassroomErrorCode = 'STUDENT_LIMIT_REACHED' | 'INVALID_CODE' | 'NAME_TAKEN' | 'NAME_NOT_ALLOWED' | 'SESSION_ENDED' | 'ROOM_LOCKED' | 'TEACHER_OWN_CLASS';

export interface JoinClassroomResult {
  success: boolean;
  classroomId?: string;
  /** Set when the code the student typed was a LIVE GAME code — the room to enter now (for TEACHER_OWN_CLASS: the teacher's own live room). */
  gameCode?: string;
  code?: JoinClassroomErrorCode;
  /** For NAME_TAKEN: a nickname that is actually free, for one-tap acceptance. */
  suggestedName?: string;
  /** Set to true when the student is already enrolled in the classroom. */
  alreadyMember?: boolean;
  /** A returning guest on a new device was handed back their own idle seat (lib/education/seatReclaim.ts). */
  seatReclaimed?: boolean;
  /** The code was an ended game's: the server enrolled them in that class instead. */
  endedSessionCode?: boolean;
  /** The server replaced the typed name (moderation); store this one, not what was typed. */
  displayName?: string;
  /**
   * Why the join 500'd, as a bounded machine tag from the route
   * (`membership_insert:57014`, `guest_session_create:53300`, …),
   * `guest_sign_in:…` when this browser could not become a guest, or
   * `client_network` when the request never reached the server. Rides
   * `student_join_failed` as `server_error_detail` — never rendered.
   */
  serverErrorDetail?: string;
  error?: string;
}

/**
 * Hook for students to join a classroom
 */
export function useJoinClassroom() {
  const { user } = useAuth();

  const joinClassroom = useCallback(async (
    joinCode: string,
    options?: { guestName?: string; rehearsal?: boolean },
    wait?: GuestSignInWait
  ): Promise<JoinClassroomResult> => {
    try {
      // The token from the guest we just minted. Sent on the join so the route
      // writes the membership to this browser's user even when the cookie has
      // not landed yet (or still belongs to the previous person on the device).
      let accessToken: string | undefined;
      // Account-less path: a logged-out student who supplied a name joins as an
      // anonymous guest. We mint the anon identity and await the trigger-created
      // profile (race-safe) BEFORE joining, so the server route sees an
      // authenticated session. Without a name we keep the not-authenticated guard.
      if (!user?.id) {
        const guestName = options?.guestName?.trim();
        if (!guestName) {
          return { success: false, error: 'Not authenticated' };
        }
        // Nothing may be created until both the CODE and the NICKNAME have
        // had their say — an anonymous `auth.users` row cannot be un-created,
        // and the checks must be server-side (own-row RLS would report every
        // name free to this browser). Only a confident refusal stops the join;
        // `runGuestJoinPreflight` carries on through our own outages.
        const refusal = await runGuestJoinPreflight(joinCode, guestName);
        if (refusal) return { success: false, ...refusal };

        const supabase = createClient();
        const guest = await signInGuestWithRetry(supabase, guestName, wait);
        if ('detail' in guest) {
          return { success: false, error: 'Failed to start guest session', serverErrorDetail: guest.detail };
        }
        await waitForProfile(supabase, guest.user.id);
        accessToken = guest.accessToken;
      } else {
        // Signed-in join: send the session the page is actually holding, so a
        // cookie that has not landed (or still names the teacher on a shared
        // phone) cannot enrol a different person.
        try {
          const supabase = createClient();
          const { data } = await supabase.auth.getSession();
          if (data?.session?.access_token) accessToken = data.session.access_token;
        } catch {
          // Cookie session. The route still reads it.
        }
      }

      // Server-side API route enforces the free-tier student cap and reads the
      // (now authenticated, possibly guest) session to identify the student.
      const response = await fetch('/api/education/classroom/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          joinCode,
          guestName: options?.guestName,
          ...(options?.rehearsal ? { rehearsal: true } : {}),
        }),
      });

      // Only OUR full-class answer is "full". Any other 403 (an edge/WAF block in front
      // of the app) used to read as a full class too; it now falls through as an error.
      const errorBody = response.ok ? null : await response.json().catch(() => ({}));
      if (response.status === 403 && (errorBody?.error === 'STUDENT_LIMIT_REACHED' || errorBody?.code === 'STUDENT_LIMIT_REACHED')) {
        const data = errorBody;
        // The class is full. The student can do nothing about it and must not be shown
        // the server's reason — it names our free-tier limit. Hand back the code; the
        // caller renders a localized, student-appropriate line.
        return {
          success: false,
          code: 'STUDENT_LIMIT_REACHED',
          error: data.message,
        };
      }

      if (!response.ok) {
        const data = errorBody;
        if (data?.code === 'TEACHER_OWN_CLASS') {
          return {
            success: false,
            code: data.code,
            error: data.error,
            ...(typeof data.classroomId === 'string' ? { classroomId: data.classroomId } : {}),
            ...(typeof data.gameCode === 'string' ? { gameCode: data.gameCode } : {}),
          };
        }
        if (data?.code === 'ROOM_LOCKED') {
          return { success: false, code: data.code, error: data.error };
        }
        if (response.status === 410 || data?.code === 'SESSION_ENDED') {
          return { success: false, code: 'SESSION_ENDED', error: data?.error || 'Game ended' };
        }
        // A teacher deleted this guest's account. Forget it here, so the page asks for a name again.
        if (data?.code === 'SESSION_MISMATCH' && user?.is_anonymous) {
          const supabase = createClient();
          const { error: gone } = await supabase.auth.getUser();
          if (gone?.code === 'user_not_found') await supabase.auth.signOut({ scope: 'local' });
        }
        // Every 400 this route emits is a bad code (malformed JSON, failed Zod parse, or
        // no such classroom); a missing guest name is a 401, so it does not land here.
        return {
          success: false,
          ...(response.status === 400 ? { code: 'INVALID_CODE' as const } : {}),
          ...(typeof data?.detail === 'string' ? { serverErrorDetail: data.detail } : {}),
          error: data.error || 'Failed to join classroom',
        };
      }

      // `gameCode` is present only when the student joined by typing the LIVE GAME code
      // (the one on the projector) rather than the permanent roster code. It is the room
      // they should walk straight into — being on the roster is not the thing they came for.
      const { classroomId, gameCode, alreadyMember, seatReclaimed, endedSessionCode, displayName } = await response.json();

      return {
        success: true,
        classroomId,
        ...(gameCode ? { gameCode } : {}),
        ...(alreadyMember ? { alreadyMember } : {}),
        ...(seatReclaimed === true ? { seatReclaimed: true } : {}),
        ...(endedSessionCode ? { endedSessionCode: true } : {}),
        ...(typeof displayName === 'string' && displayName ? { displayName } : {}),
      };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to join classroom';
      logger.error('Exception in joinClassroom:', error);
      // The request never reached the server (or its answer never made it
      // back) — a different failure from any 500, and worth telling apart.
      return { success: false, error, serverErrorDetail: 'client_network' };
    }
  }, [user]);

  return { joinClassroom };
}
