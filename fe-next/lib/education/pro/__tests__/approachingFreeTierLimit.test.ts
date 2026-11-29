import { describe, expect, it } from 'vitest';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { approachingFreeTierLimit } from '../approachingFreeTierLimit';
import { shouldShowEarlyOffer } from '../earlyOfferDismiss';

describe('approachingFreeTierLimit', () => {
  it('is false on an empty or early free plan', () => {
    expect(approachingFreeTierLimit()).toBe(false);
    expect(approachingFreeTierLimit({ classroomCount: 1, studentCount: 28, assignmentCount: 1 })).toBe(false);
  });

  it('is true at two of three classes, 40 students, or two assignments', () => {
    expect(approachingFreeTierLimit({ classroomCount: FREE_TIER_LIMITS.classes - 1 })).toBe(true);
    expect(approachingFreeTierLimit({ studentCount: FREE_TIER_LIMITS.studentsPerClass - 10 })).toBe(true);
    expect(approachingFreeTierLimit({ assignmentCount: FREE_TIER_LIMITS.assignmentsPerClass - 1 })).toBe(true);
  });
});

describe('shouldShowEarlyOffer', () => {
  it('hides a dismissed offer until the next session, then shows it again near a cap', () => {
    expect(shouldShowEarlyOffer(false, { classroomCount: 1 })).toBe(true);
    expect(shouldShowEarlyOffer(true, { classroomCount: 1 })).toBe(false);
    expect(shouldShowEarlyOffer(true, { classroomCount: 2 })).toBe(true);
  });
});
