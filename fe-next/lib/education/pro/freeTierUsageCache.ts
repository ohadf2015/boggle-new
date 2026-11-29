import { getClassrooms, getClassroomAssignments } from '@/lib/supabase/education';
import type { FreeTierUsage } from './approachingFreeTierLimit';

/** In-memory snapshot of the same classroom and assignment lists Home and class pages already load. */
type ClassroomRow = { id: string; member_count: number };

let classroomsSnap: { teacherId: string; classrooms: ClassroomRow[] } | null = null;
const assignmentCountByClass = new Map<string, number>();
let classroomsInflight: Promise<void> | null = null;
const assignmentInflight = new Map<string, Promise<void>>();

function memberCount(row: { id: string; member_count?: number }): ClassroomRow {
  return { id: row.id, member_count: row.member_count ?? 0 };
}

/** Record a classroom list the teacher already loaded (Home, lobby, class page). */
export function rememberClassrooms(
  teacherId: string,
  classrooms: readonly { id: string; member_count?: number }[],
): void {
  classroomsSnap = { teacherId, classrooms: classrooms.map(memberCount) };
}

/** Record an assignment list length the teacher already loaded for this class. */
export function rememberAssignments(classroomId: string, count: number): void {
  assignmentCountByClass.set(classroomId, count);
}

/**
 * Usage from memory only. Returns undefined when this teacher has no classroom
 * snapshot yet, so a caller never treats "not loaded" as zero classes.
 */
export function usageFromCache(teacherId: string, classroomId?: string | null): FreeTierUsage | undefined {
  const assignmentsKnown = !!classroomId && assignmentCountByClass.has(classroomId);
  if (!classroomsSnap || classroomsSnap.teacherId !== teacherId) {
    return assignmentsKnown ? { assignmentCount: assignmentCountByClass.get(classroomId!) } : undefined;
  }
  const list = classroomsSnap.classrooms;
  const row = classroomId ? list.find((c) => c.id === classroomId) : undefined;
  // This class's roster when we know it; otherwise the fullest class, as Home does.
  const studentCount = row ? row.member_count : Math.max(0, ...list.map((c) => c.member_count));
  return {
    classroomCount: list.length,
    studentCount,
    ...(assignmentsKnown ? { assignmentCount: assignmentCountByClass.get(classroomId!) } : {}),
  };
}

function cacheComplete(teacherId: string, classroomId?: string | null): boolean {
  if (!classroomsSnap || classroomsSnap.teacherId !== teacherId) return false;
  if (classroomId && !assignmentCountByClass.has(classroomId)) return false;
  return true;
}

async function ensureClassrooms(teacherId: string): Promise<void> {
  if (classroomsSnap?.teacherId === teacherId) return;
  if (!classroomsInflight) {
    classroomsInflight = getClassrooms(teacherId)
      .then(({ data, error }) => {
        if (!error) rememberClassrooms(teacherId, data ?? []);
      })
      .finally(() => {
        classroomsInflight = null;
      });
  }
  await classroomsInflight;
}

async function ensureAssignments(classroomId: string): Promise<void> {
  if (assignmentCountByClass.has(classroomId)) return;
  const pending = assignmentInflight.get(classroomId);
  if (pending) {
    await pending;
    return;
  }
  const next = getClassroomAssignments(classroomId)
    .then(({ data, error }) => {
      if (!error) rememberAssignments(classroomId, (data ?? []).length);
    })
    .finally(() => {
      assignmentInflight.delete(classroomId);
    });
  assignmentInflight.set(classroomId, next);
  await next;
}

/**
 * Return cached usage, fetching only the pieces that are missing.
 * Shared in-flight promises mean a second caller does not start another trip.
 * A failed read leaves that field unset rather than inventing a zero.
 */
export async function loadFreeTierUsage(
  teacherId: string,
  classroomId?: string | null,
): Promise<FreeTierUsage | undefined> {
  const jobs: Promise<void>[] = [];
  if (classroomsSnap?.teacherId !== teacherId) jobs.push(ensureClassrooms(teacherId));
  if (classroomId && !assignmentCountByClass.has(classroomId)) jobs.push(ensureAssignments(classroomId));
  if (jobs.length) await Promise.all(jobs);
  return usageFromCache(teacherId, classroomId);
}

export function isFreeTierUsageCacheComplete(teacherId: string, classroomId?: string | null): boolean {
  return cacheComplete(teacherId, classroomId);
}

/** Test-only: drop the in-memory snapshot. */
export function resetFreeTierUsageCache(): void {
  classroomsSnap = null;
  assignmentCountByClass.clear();
  classroomsInflight = null;
  assignmentInflight.clear();
}
