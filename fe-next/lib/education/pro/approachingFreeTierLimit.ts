import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';

/** Class, student, or assignment counts a free teacher is approaching the cap of. */
export interface FreeTierUsage {
  classroomCount?: number;
  /** Largest class, or the class on the current page. */
  studentCount?: number;
  assignmentCount?: number;
}

/** One seat shy of the class or assignment cap, or 10 seats shy of the student cap. */
export function approachingFreeTierLimit(usage: FreeTierUsage = {}): boolean {
  if ((usage.classroomCount ?? 0) >= FREE_TIER_LIMITS.classes - 1) return true;
  if ((usage.studentCount ?? 0) >= FREE_TIER_LIMITS.studentsPerClass - 10) return true;
  if ((usage.assignmentCount ?? 0) >= FREE_TIER_LIMITS.assignmentsPerClass - 1) return true;
  return false;
}
