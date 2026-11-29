'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

const ASSIGNMENTS_CHANGED_EVENT = 'lexiclash:assignments-changed';
import {
  getClassroomAssignments,
  createAssignment as createAssignmentAPI,
  deleteAssignment as deleteAssignmentAPI,
} from '@/lib/supabase/education/assignments';
import type { TeacherAssignment, AssignmentStatus, AssignmentType } from '@/lib/supabase/education/types';
import type { AssignmentFocusValue } from '@/lib/education/wordcraftAssignment';
import logger from '@/utils/logger';
import { trackEduTeacherActionFailed } from '@/lib/education/telemetry';
import { trackAssignmentCreated } from '@/lib/education/assignmentEvents';
import { teacherFunnelPlan } from '@/lib/education/teacherOnboardingFunnel';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { rememberAssignments } from '@/lib/education/pro/freeTierUsageCache';

interface UseAssignmentsState {
  assignments: TeacherAssignment[];
  isLoading: boolean;
  error: string | null;
}

interface UseAssignmentsActions {
  createAssignment: (data: {
    classroom_id: string;
    lesson_id: string;
    teacher_id: string;
    assignment_type?: AssignmentType;
    due_date?: string | null;
    title?: string | null;
    instructions?: string | null;
    practice_focus?: AssignmentFocusValue | null;
    word_count_target?: number | null;
  }) => Promise<{ success: boolean; error?: string; alreadyAssigned?: boolean }>;
  deleteAssignment: (assignmentId: string) => Promise<void>;
  refresh: () => Promise<void>;
  getAssignmentStatus: (assignment: TeacherAssignment) => AssignmentStatus;
}

export type UseAssignmentsReturn = UseAssignmentsState & UseAssignmentsActions;

/**
 * Hook for managing teacher assignments
 *
 * Provides:
 * - Reactive assignment list with completion stats
 * - Optimistic updates for create/delete operations
 * - Assignment status computation (active/overdue/completed)
 * - Manual refresh capability
 */
export function useAssignments(classroomId: string | null): UseAssignmentsReturn {
  const { language } = useLanguage();
  const { hasPro, status, loading: proLoading } = useTeacherPro();
  const [state, setState] = useState<UseAssignmentsState>({
    assignments: [],
    isLoading: false,
    error: null,
  });

  const fetchAssignments = useCallback(async () => {
    if (!classroomId) {
      setState({ assignments: [], isLoading: false, error: null });
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const { data, error } = await getClassroomAssignments(classroomId);

      if (error) {
        setState({ assignments: [], isLoading: false, error: error.message });
        return;
      }

      rememberAssignments(classroomId, data.length);
      setState({ assignments: data, isLoading: false, error: null });
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to fetch assignments';
      logger.error('Exception in fetchAssignments:', error);
      setState({ assignments: [], isLoading: false, error });
    }
  }, [classroomId]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  // Sibling instances (the dashboard's creator dialog vs its tracking panel)
  // refetch when one of them creates an assignment for this classroom.
  const instanceId = useRef(Symbol('useAssignments'));
  useEffect(() => {
    if (!classroomId || typeof window === 'undefined') return;
    const onChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ classroomId: string; source: symbol }>).detail;
      if (detail?.classroomId === classroomId && detail.source !== instanceId.current) void fetchAssignments();
    };
    window.addEventListener(ASSIGNMENTS_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(ASSIGNMENTS_CHANGED_EVENT, onChanged);
  }, [classroomId, fetchAssignments]);

  const createAssignment = useCallback(
    async (data: {
      classroom_id: string;
      lesson_id: string;
      teacher_id: string;
      assignment_type?: AssignmentType;
      due_date?: string | null;
      title?: string | null;
      instructions?: string | null;
      practice_focus?: AssignmentFocusValue | null;
      word_count_target?: number | null;
    }): Promise<{ success: boolean; error?: string; alreadyAssigned?: boolean }> => {
      // Optimistic update: add temporary assignment
      const tempId = `temp-${Date.now()}`;
      const optimisticAssignment: TeacherAssignment = {
        id: tempId,
        classroom_id: data.classroom_id,
        lesson_id: data.lesson_id,
        teacher_id: data.teacher_id,
        assignment_type: data.assignment_type || 'practice',
        due_date: data.due_date || null,
        title: data.title || null,
        instructions: data.instructions || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        completion_count: 0,
        student_count: 0,
      };

      setState(prev => ({
        ...prev,
        assignments: [optimisticAssignment, ...prev.assignments],
      }));

      try {
        const { data: newAssignment, error, alreadyAssigned } = await createAssignmentAPI({
          ...data,
          // Activation-funnel slices for the first_assignment step — the same
          // reads assignment_created stamps, so the two events always agree.
          locale: language,
          plan: teacherFunnelPlan({ hasPro, status, loading: proLoading }),
        });

        if (alreadyAssigned) {
          // Same lesson, same class: the existing assignment was updated with
          // the new due date/settings (or could not be). Never list it twice.
          setState(prev => ({
            ...prev,
            assignments: prev.assignments
              .filter(a => a.id !== tempId)
              .map(a =>
                newAssignment && a.id === newAssignment.id
                  ? ({ ...a, ...newAssignment } as TeacherAssignment)
                  : a
              ),
          }));
          if (!newAssignment) return { success: false, alreadyAssigned: true, error: error?.message };
          window.dispatchEvent(new CustomEvent(ASSIGNMENTS_CHANGED_EVENT, {
            detail: { classroomId: data.classroom_id, source: instanceId.current },
          }));
          return { success: true, alreadyAssigned: true };
        }

        if (error) {
          // Rollback optimistic update
          setState(prev => ({
            ...prev,
            assignments: prev.assignments.filter(a => a.id !== tempId),
          }));
          trackEduTeacherActionFailed({ action: 'create_assignment', reason: error.message });
          return { success: false, error: error.message };
        }

        // Replace temp with real assignment
        setState(prev => ({
          ...prev,
          assignments: prev.assignments.map(a =>
            a.id === tempId
              ? ({ ...newAssignment, completion_count: 0, student_count: 0 } as TeacherAssignment)
              : a
          ),
        }));
        window.dispatchEvent(new CustomEvent(ASSIGNMENTS_CHANGED_EVENT, {
          detail: { classroomId: data.classroom_id, source: instanceId.current },
        }));
        trackAssignmentCreated({
          classroom_id: data.classroom_id,
          assignment_id: newAssignment?.id,
          kind: typeof data.word_count_target === 'number' ? 'word_count' : 'lesson',
          due_date: data.due_date ?? null,
          word_count_target: data.word_count_target ?? null,
          // Same event the template path emits. Locale + plan so a plan
          // breakdown of assignment_created does not drop the lesson publish.
          // teacherFunnelPlan keeps a trialing teacher off the paying slice.
          locale: language,
          plan: teacherFunnelPlan({ hasPro, status, loading: proLoading }),
        });

        return { success: true };
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Failed to create assignment';
        logger.error('Exception in createAssignment:', error);
        trackEduTeacherActionFailed({ action: 'create_assignment', reason: error });

        // Rollback optimistic update
        setState(prev => ({
          ...prev,
          assignments: prev.assignments.filter(a => a.id !== tempId),
        }));

        return { success: false, error };
      }
    },
    [language, hasPro, status, proLoading]
  );

  const deleteAssignment = useCallback(async (assignmentId: string): Promise<void> => {
    // Optimistic update: remove immediately
    setState(prev => ({
      ...prev,
      assignments: prev.assignments.filter(a => a.id !== assignmentId),
    }));

    try {
      const { error } = await deleteAssignmentAPI(assignmentId);

      if (error) {
        logger.error('Error deleting assignment:', error.message);
        // Optionally: rollback by refetching
        // For now, we keep the optimistic update even on error
      }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete assignment';
      logger.error('Exception in deleteAssignment:', error);
    }
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    await fetchAssignments();
  }, [fetchAssignments]);

  const getAssignmentStatus = useCallback(
    (assignment: TeacherAssignment): AssignmentStatus => {
      // Check if all students have completed
      if (
        assignment.completion_count !== undefined &&
        assignment.student_count !== undefined &&
        assignment.completion_count >= assignment.student_count &&
        assignment.student_count > 0
      ) {
        return 'completed';
      }

      // Check if overdue
      if (assignment.due_date) {
        const now = new Date();
        const dueDate = new Date(assignment.due_date);
        if (dueDate < now) {
          return 'overdue';
        }
      }

      // Default to active
      return 'active';
    },
    []
  );

  return {
    ...state,
    createAssignment,
    deleteAssignment,
    refresh,
    getAssignmentStatus,
  };
}
