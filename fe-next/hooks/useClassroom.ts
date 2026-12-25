'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMounted } from '@/hooks/useMounted';
import {
  getClassrooms,
  getClassroom,
  updateClassroom as updateClassroomAPI,
  deleteClassroom as deleteClassroomAPI,
  type ClassroomWithMembers,
  type Classroom,
  type Language,
} from '@/lib/supabase/education';
import type { LeaderboardVisibility } from '@/lib/supabase/education/types';
import logger from '@/utils/logger';
import { trackEduTeacherActionFailed } from '@/lib/education/telemetry';
import { rememberClassrooms } from '@/lib/education/pro/freeTierUsageCache';

interface UseClassroomsState {
  classrooms: ClassroomWithMembers[];
  isLoading: boolean;
  error: string | null;
}

interface UseClassroomsActions {
  refresh: () => Promise<void>;
  createClassroom: (name: string, language: Language) => Promise<{ success: boolean; data?: Classroom; error?: string; code?: string; currentCount?: number; limit?: number | null }>;
  updateClassroom: (id: string, updates: { name?: string; language?: Language; leaderboard_visibility?: LeaderboardVisibility }) => Promise<{ success: boolean; error?: string }>;
  deleteClassroom: (id: string, eraseRecords?: boolean) => Promise<{ success: boolean; error?: string }>;
}

export type UseClassroomsReturn = UseClassroomsState & UseClassroomsActions;

/**
 * Hook for managing teacher's classrooms
 *
 * Provides:
 * - List of classrooms with member counts
 * - Create/update/delete operations
 * - Automatic refresh on auth state change
 */
/**
 * Every mounted `useClassrooms` that wants to hear about a write.
 *
 * The rows live in a per-instance `useState`, so each consumer holds a private
 * copy — ClassroomManager, LessonBuilder, TeacherDashboard,
 * LessonAssignmentDialog and PlayTabFirstRunCard all mount their own. A
 * teacher who created a class in one of them found her new class missing
 * from the lesson editor's dropdown until a full reload, because the
 * optimistic update reached exactly one copy (recurring pitfall class 1: one
 * fact, five copies, no way to tell which is current).
 *
 * A write therefore tells the others to refetch. Doing it here rather than
 * asking six call sites to remember is the point: a rule that must be followed
 * by hand at every new call site is a rule that will be missed.
 */
const classroomListSubscribers = new Set<() => void>();

/** Tell every OTHER mounted list to refetch after a write. */
function broadcastClassroomsChanged(except?: () => void): void {
  for (const notify of classroomListSubscribers) {
    if (notify !== except) notify();
  }
}

const CLASSROOM_RETRY_MS = 800;

export function useClassrooms(): UseClassroomsReturn {
  const { isAuthenticated, user } = useAuth();
  const isMounted = useMounted();

  const [state, setState] = useState<UseClassroomsState>({
    classrooms: [],
    isLoading: true,
    error: null,
  });

  // Depend on the user ID, not the user OBJECT. `fetchClassrooms` is a dependency of the
  // initial-fetch effect below, so if this callback's identity changes on every render the
  // effect refires on every render and the hook fetches in a loop. Today `AuthContext`
  // memoises its value so `user` is reference-stable and that does not happen — but the hook
  // should not be one refactor of that memo away from hammering the DB. The ID is all this
  // callback actually reads.
  const userId = user?.id;

  // Fetch all classrooms for the current teacher
  const fetchClassrooms = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setState(prev => ({
        ...prev,
        classrooms: [],
        isLoading: false,
      }));
      return;
    }

    const read = () => getClassrooms(userId).catch((err: unknown) => {
      logger.error('Error fetching classrooms:', err);
      return { data: [], error: { message: 'Failed to load classrooms' } };
    });
    try {
      let { data, error } = await read();
      // One quiet retry: a classroom laptop on busy school wifi drops a read now and then.
      if (error) {
        await new Promise((r) => setTimeout(r, CLASSROOM_RETRY_MS));
        ({ data, error } = await read());
      }

      if (!error) rememberClassrooms(userId, data);
      if (isMounted.current) {
        setState({
          classrooms: data,
          isLoading: false,
          error: error ? error.message : null,
        });
      }
    } catch (err) {
      logger.error('Error fetching classrooms:', err);
      if (isMounted.current) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Failed to load classrooms',
        }));
      }
    }
  }, [isAuthenticated, userId, isMounted]);

  // Refresh classroom list
  const refresh = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    await fetchClassrooms();
  }, [fetchClassrooms]);

  // Refetch quietly when another mounted list reports a write. No `isLoading`
  // flip: this is a background reconcile, and flashing a spinner across every
  // open dropdown because a class was created elsewhere would be worse than the
  // staleness it fixes.
  const selfNotifyRef = useRef<() => void>(() => {});
  useEffect(() => {
    const notify = () => { void fetchClassrooms(); };
    selfNotifyRef.current = notify;
    classroomListSubscribers.add(notify);
    // Unsubscribe on unmount, or every closed dialog stays subscribed for the
    // rest of the session and refetches forever.
    return () => { classroomListSubscribers.delete(notify); };
  }, [fetchClassrooms]);

  // Create new classroom (calls server-side API route for enforcement)
  const createClassroom = useCallback(async (
    name: string,
    language: Language
  ): Promise<{ success: boolean; data?: Classroom; error?: string; code?: string; currentCount?: number; limit?: number | null }> => {
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      // Call server-side API route which enforces subscription limits
      const response = await fetch('/api/education/classroom/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // uiLocale: the language of the automatic class-link email (the page's), not the class's.
        body: JSON.stringify({ name, language, uiLocale: typeof document !== 'undefined' ? document.documentElement.lang || null : null }),
      });

      if (response.status === 403) {
        const data = await response.json();
        trackEduTeacherActionFailed({ action: 'create_classroom', reason: String(data.error || 'forbidden') });
        return {
          success: false,
          error: data.message || 'Classroom limit reached. Upgrade to Pro for unlimited classrooms.',
          code: data.error,
          currentCount: data.currentCount,
          limit: data.limit,
        };
      }

      if (!response.ok) {
        const data = await response.json();
        trackEduTeacherActionFailed({ action: 'create_classroom', reason: String(data.error || `http_${response.status}`) });
        return { success: false, error: data.error || 'Failed to create classroom' };
      }

      const { data: classroom } = await response.json();

      // Optimistically update state
      if (isMounted.current && classroom) {
        setState(prev => ({
          ...prev,
          classrooms: [{ ...classroom, member_count: 0 }, ...prev.classrooms],
        }));
      }

      // Tell every other mounted list, or the lesson editor's dropdown keeps
      // serving the rows it fetched before this class existed.
      broadcastClassroomsChanged(selfNotifyRef.current);

      return { success: true, data: classroom };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create classroom';
      logger.error('Exception in createClassroom:', error);
      trackEduTeacherActionFailed({ action: 'create_classroom', reason: error });
      return { success: false, error };
    }
  }, [user, isMounted]);

  // Update classroom
  const updateClassroom = useCallback(async (
    id: string,
    updates: { name?: string; language?: Language; leaderboard_visibility?: LeaderboardVisibility }
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await updateClassroomAPI(id, updates);

      if (error) {
        return { success: false, error: error.message };
      }

      // Optimistically update state
      if (isMounted.current) {
        setState(prev => ({
          ...prev,
          classrooms: prev.classrooms.map(c =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      }

      broadcastClassroomsChanged(selfNotifyRef.current);

      return { success: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update classroom';
      logger.error('Exception in updateClassroom:', error);
      return { success: false, error };
    }
  }, [isMounted]);

  // Delete classroom
  const deleteClassroom = useCallback(async (id: string, eraseRecords = false): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await deleteClassroomAPI(id, eraseRecords);

      if (error) {
        return { success: false, error: error.message };
      }

      // Optimistically update state
      if (isMounted.current) {
        setState(prev => ({
          ...prev,
          classrooms: prev.classrooms.filter(c => c.id !== id),
        }));
      }

      broadcastClassroomsChanged(selfNotifyRef.current);

      return { success: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete classroom';
      logger.error('Exception in deleteClassroom:', error);
      return { success: false, error };
    }
  }, [isMounted]);

  // Initial fetch
  useEffect(() => {
    if (isAuthenticated) {
      fetchClassrooms();
    } else {
      setState({
        classrooms: [],
        isLoading: false,
        error: null,
      });
    }
  }, [isAuthenticated, fetchClassrooms]);

  // Refetch when the teacher comes back to the dashboard, so member counts are not stale.
  // (A student joining is otherwise invisible: the initial fetch runs once per auth change.)
  //
  // Both guards live in REFS, and `state.isLoading` is deliberately NOT a dependency. Holding
  // them in the effect body instead is subtly broken: `isLoading` in the deps makes this effect
  // re-run twice per fetch, and a `let` declared inside the effect resets on every re-run — so
  // the debounce collapsed in exactly the case it exists for (focus + visibilitychange arriving
  // together: the first refetch flips isLoading, the effect re-runs, the timestamp resets to 0,
  // and the second event refetches again). Reading `isLoading` from the closure was stale too.
  const lastRefetchAtRef = useRef(0);
  const refetchInFlightRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      return; // No listeners for signed-out visitors.
    }

    const REFETCH_DEBOUNCE_MS = 1000;

    const maybeRefetch = async () => {
      if (refetchInFlightRef.current) return;
      const now = Date.now();
      if (now - lastRefetchAtRef.current < REFETCH_DEBOUNCE_MS) return;
      lastRefetchAtRef.current = now;
      refetchInFlightRef.current = true;
      try {
        // Quiet like the cross-list reconcile: a loading flip here re-skeletoned
        // the teacher home on every refocus and it read as the page reloading.
        await fetchClassrooms();
      } finally {
        refetchInFlightRef.current = false;
      }
    };

    // Only a transition INTO visible is interesting — hiding the tab must not fetch.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void maybeRefetch();
    };
    const handleFocus = () => {
      void maybeRefetch();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, userId, fetchClassrooms]);

  return {
    ...state,
    refresh,
    createClassroom,
    updateClassroom,
    deleteClassroom,
  };
}

// =============================================
// SINGLE CLASSROOM HOOK
// =============================================

interface UseClassroomState {
  classroom: ClassroomWithMembers | null;
  isLoading: boolean;
  error: string | null;
}

interface UseClassroomActions {
  refresh: () => Promise<void>;
  update: (updates: { name?: string; language?: Language; leaderboard_visibility?: LeaderboardVisibility }) => Promise<{ success: boolean; error?: string }>;
  deleteClassroom: () => Promise<{ success: boolean; error?: string }>;
}

export type UseClassroomReturn = UseClassroomState & UseClassroomActions;

/**
 * Hook for managing a single classroom
 *
 * Provides:
 * - Classroom details with member count
 * - Update/delete operations
 * - Auto-refresh on mount
 */
export function useClassroom(classroomId: string | undefined): UseClassroomReturn {
  const isMounted = useMounted();

  const [state, setState] = useState<UseClassroomState>({
    classroom: null,
    isLoading: true,
    error: null,
  });

  // Fetch classroom details
  const fetchClassroom = useCallback(async () => {
    if (!classroomId) {
      setState({
        classroom: null,
        isLoading: false,
        error: null,
      });
      return;
    }

    try {
      const { data, error } = await getClassroom(classroomId);

      if (isMounted.current) {
        setState({
          classroom: data,
          isLoading: false,
          error: error ? error.message : null,
        });
      }
    } catch (err) {
      logger.error('Error fetching classroom:', err);
      if (isMounted.current) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Failed to load classroom',
        }));
      }
    }
  }, [classroomId, isMounted]);

  // Refresh classroom
  const refresh = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    await fetchClassroom();
  }, [fetchClassroom]);

  // Update classroom
  const update = useCallback(async (
    updates: { name?: string; language?: Language; leaderboard_visibility?: LeaderboardVisibility }
  ): Promise<{ success: boolean; error?: string }> => {
    if (!classroomId) {
      return { success: false, error: 'No classroom ID' };
    }

    try {
      const { error } = await updateClassroomAPI(classroomId, updates);

      if (error) {
        return { success: false, error: error.message };
      }

      // Optimistically update state
      if (isMounted.current && state.classroom) {
        setState(prev => ({
          ...prev,
          classroom: prev.classroom ? { ...prev.classroom, ...updates } : null,
        }));
      }

      return { success: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update classroom';
      logger.error('Exception in update:', error);
      return { success: false, error };
    }
  }, [classroomId, isMounted, state.classroom]);

  // Delete classroom
  const deleteClassroom = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!classroomId) {
      return { success: false, error: 'No classroom ID' };
    }

    try {
      const { error } = await deleteClassroomAPI(classroomId);

      if (error) {
        return { success: false, error: error.message };
      }

      // Clear state after deletion
      if (isMounted.current) {
        setState({
          classroom: null,
          isLoading: false,
          error: null,
        });
      }

      return { success: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete classroom';
      logger.error('Exception in deleteClassroom:', error);
      return { success: false, error };
    }
  }, [classroomId, isMounted]);

  // Initial fetch
  useEffect(() => {
    fetchClassroom();
  }, [fetchClassroom]);

  return {
    ...state,
    refresh,
    update,
    deleteClassroom,
  };
}
