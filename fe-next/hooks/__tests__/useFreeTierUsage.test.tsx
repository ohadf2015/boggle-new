import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { rememberAssignments, rememberClassrooms, resetFreeTierUsageCache } from '@/lib/education/pro/freeTierUsageCache';

const auth = vi.hoisted(() => ({ user: { id: 't1' } as { id: string } | null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));

const getClassrooms = vi.hoisted(() => vi.fn());
const getClassroomAssignments = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/education', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getClassrooms: (...a: unknown[]) => getClassrooms(...a),
  getClassroomAssignments: (...a: unknown[]) => getClassroomAssignments(...a),
}));

import { useFreeTierUsage } from '../useFreeTierUsage';

beforeEach(() => {
  resetFreeTierUsageCache();
  auth.user = { id: 't1' };
  getClassrooms.mockReset();
  getClassroomAssignments.mockReset();
});

describe('useFreeTierUsage', () => {
  it('returns a warm cache on the first paint with no network', () => {
    rememberClassrooms('t1', [{ id: 'c1', member_count: 40 }]);
    rememberAssignments('c1', 2);
    const { result } = renderHook(() => useFreeTierUsage('c1', true));
    expect(result.current).toEqual({
      settled: true,
      usage: { classroomCount: 1, studentCount: 40, assignmentCount: 2 },
    });
    expect(getClassrooms).not.toHaveBeenCalled();
    expect(getClassroomAssignments).not.toHaveBeenCalled();
  });

  it('fills a cold cache in the background without inventing zeros on failure', async () => {
    getClassrooms.mockResolvedValue({ data: [], error: { message: 'down' } });
    getClassroomAssignments.mockResolvedValue({ data: [], error: { message: 'down' } });
    const { result } = renderHook(() => useFreeTierUsage('c1', true));
    expect(result.current.settled).toBe(false);
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect(result.current.usage).toBeUndefined();
  });

  it('does not fetch when disabled', () => {
    const { result } = renderHook(() => useFreeTierUsage('c1', false));
    expect(result.current).toEqual({ settled: true, usage: undefined });
    expect(getClassrooms).not.toHaveBeenCalled();
  });
});
