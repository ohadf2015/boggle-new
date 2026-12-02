import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  isFreeTierUsageCacheComplete,
  loadFreeTierUsage,
  rememberAssignments,
  rememberClassrooms,
  resetFreeTierUsageCache,
  usageFromCache,
} from '../freeTierUsageCache';

const getClassrooms = vi.hoisted(() => vi.fn());
const getClassroomAssignments = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/education', () => ({
  getClassrooms: (...a: unknown[]) => getClassrooms(...a),
  getClassroomAssignments: (...a: unknown[]) => getClassroomAssignments(...a),
}));

beforeEach(() => {
  resetFreeTierUsageCache();
  getClassrooms.mockReset();
  getClassroomAssignments.mockReset();
});

describe('freeTierUsageCache', () => {
  it('returns nothing until this teacher has a classroom snapshot, so a miss is not zero classes', () => {
    expect(usageFromCache('t1', 'c1')).toBeUndefined();
    rememberAssignments('c1', 2);
    expect(usageFromCache('t1', 'c1')).toEqual({ assignmentCount: 2 });
  });

  it('uses this class roster when the id is known, and the fullest class otherwise', () => {
    rememberClassrooms('t1', [
      { id: 'c1', member_count: 12 },
      { id: 'c2', member_count: 41 },
    ]);
    expect(usageFromCache('t1', 'c1')).toEqual({ classroomCount: 2, studentCount: 12 });
    expect(usageFromCache('t1')).toEqual({ classroomCount: 2, studentCount: 41 });
  });

  it('does not invent an assignment count when that list has not been loaded', () => {
    rememberClassrooms('t1', [{ id: 'c1', member_count: 8 }]);
    expect(usageFromCache('t1', 'c1')).toEqual({ classroomCount: 1, studentCount: 8 });
    expect(isFreeTierUsageCacheComplete('t1', 'c1')).toBe(false);
    rememberAssignments('c1', 2);
    expect(usageFromCache('t1', 'c1')).toEqual({ classroomCount: 1, studentCount: 8, assignmentCount: 2 });
    expect(isFreeTierUsageCacheComplete('t1', 'c1')).toBe(true);
  });

  it('returns cached usage without another trip when the snapshot is already warm', async () => {
    rememberClassrooms('t1', [{ id: 'c1', member_count: 40 }, { id: 'c2', member_count: 3 }]);
    rememberAssignments('c1', 1);
    await expect(loadFreeTierUsage('t1', 'c1')).resolves.toEqual({
      classroomCount: 2,
      studentCount: 40,
      assignmentCount: 1,
    });
    expect(getClassrooms).not.toHaveBeenCalled();
    expect(getClassroomAssignments).not.toHaveBeenCalled();
  });

  it('fetches only the missing pieces and shares one in-flight request', async () => {
    getClassrooms.mockResolvedValue({
      data: [{ id: 'c1', member_count: 9 }, { id: 'c2', member_count: 4 }],
      error: null,
    });
    getClassroomAssignments.mockResolvedValue({ data: [{ id: 'a1' }, { id: 'a2' }], error: null });
    const [first, second] = await Promise.all([loadFreeTierUsage('t1', 'c1'), loadFreeTierUsage('t1', 'c1')]);
    expect(first).toEqual({ classroomCount: 2, studentCount: 9, assignmentCount: 2 });
    expect(second).toEqual(first);
    expect(getClassrooms).toHaveBeenCalledTimes(1);
    expect(getClassroomAssignments).toHaveBeenCalledTimes(1);
  });

  it('leaves a field unset when a read fails, rather than inventing a zero', async () => {
    getClassrooms.mockResolvedValue({ data: [], error: { message: 'down' } });
    getClassroomAssignments.mockResolvedValue({ data: [], error: { message: 'down' } });
    await expect(loadFreeTierUsage('t1', 'c1')).resolves.toBeUndefined();
    expect(usageFromCache('t1', 'c1')).toBeUndefined();
  });
});
