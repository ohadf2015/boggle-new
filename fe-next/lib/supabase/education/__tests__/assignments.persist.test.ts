import { vi, type Mock } from 'vitest';
/**
 * Regression guard for the dead teacher_assignments write path.
 *
 * Prod had 0 rows EVER in teacher_assignments while lesson_assignments carried
 * every real assignment: migration 20260215100000 created the table but no code
 * path ever inserted into it — createAssignment and friends write
 * lesson_assignments. 20261203120000 dropped the dead tables. These tests prove
 * every assignment helper persists through lesson_assignments and that nothing
 * in the write path names the dropped tables again.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { supabase as _supabase } from '@/lib/supabase';
import { createAssignment, assignLesson, updateAssignment, deleteAssignment } from '../assignments';

const supabase = _supabase!;

vi.mock('@/lib/supabase', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/utils/logger', () => ({
  __esModule: true,
  default: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/lib/education/teacherActivationFunnel', () => ({
  captureTeacherActivationFunnelStep: vi.fn(),
  captureTeacherActivationFunnelCompleted: vi.fn(),
}));

const DEAD_TABLES = ['teacher_assignments', 'assignment_completions'];
const PERSISTED_ROW = {
  id: 'a1',
  classroom_id: 'c1',
  lesson_id: 'l1',
  due_date: null,
  created_at: '2026-12-03T00:00:00Z',
};

let fromCalls: string[];
let insertPayloads: unknown[];
let updatePayloads: unknown[];

beforeEach(() => {
  vi.clearAllMocks();
  fromCalls = [];
  insertPayloads = [];
  updatePayloads = [];
  (supabase.from as Mock).mockImplementation((table: string) => {
    fromCalls.push(table);
    if (DEAD_TABLES.includes(table)) {
      throw new Error(`${table} was dropped in 20261203120000 — nothing may read or write it`);
    }
    if (table === 'classrooms') {
      // createAssignment's first-assignment gate reads the teacher's classrooms.
      return { select: vi.fn(() => ({ eq: vi.fn(async () => ({ data: [{ id: 'c1' }], error: null })) })) };
    }
    if (table === 'vocabulary_lessons') {
      // recordLessonPlays lookup (fire-and-forget after a successful write).
      return { select: vi.fn(() => ({ in: vi.fn(async () => ({ data: [], error: null })) })) };
    }
    if (table !== 'lesson_assignments') throw new Error(`unexpected table ${table}`);
    const single = vi.fn(async () => ({ data: PERSISTED_ROW, error: null }));
    const insert = vi.fn((payload: unknown) => {
      insertPayloads.push(payload);
      return { select: vi.fn(() => ({ single })) };
    });
    // Head-count for the funnel gate; 3 ≠ 0 keeps the first-assignment funnel
    // (and its beacon) out of this test's way.
    const headSelect = vi.fn(() => ({ in: vi.fn(async () => ({ count: 3, error: null })) }));
    const update = vi.fn((patch: unknown) => {
      updatePayloads.push(patch);
      return { eq: vi.fn(() => ({ select: vi.fn(() => ({ single })) })) };
    });
    const deleteFn = vi.fn(() => ({ eq: vi.fn(async () => ({ error: null })) }));
    return { insert, select: headSelect, update, delete: deleteFn };
  });
});

describe('assignment write path persists through lesson_assignments', () => {
  it('createAssignment inserts the assignment and returns the persisted row', async () => {
    const res = await createAssignment({
      classroom_id: 'c1',
      lesson_id: 'l1',
      teacher_id: 't1',
      assignment_type: 'practice',
    });
    expect(res.error).toBeNull();
    expect(res.data).toEqual(PERSISTED_ROW);
    expect(insertPayloads).toEqual([{ classroom_id: 'c1', lesson_id: 'l1', due_date: null }]);
    expect(fromCalls).toContain('lesson_assignments');
  });

  it('assignLesson (legacy) inserts through the same table', async () => {
    const res = await assignLesson('l1', 'c1');
    expect(res.error).toBeNull();
    expect(res.data).toEqual(PERSISTED_ROW);
    expect(insertPayloads).toEqual([{ lesson_id: 'l1', classroom_id: 'c1', due_date: null }]);
  });

  it('updateAssignment patches the persisted row by id', async () => {
    const res = await updateAssignment('a1', { due_date: '2026-12-10' });
    expect(res.error).toBeNull();
    expect(updatePayloads).toEqual([{ due_date: '2026-12-10' }]);
    expect(fromCalls).toEqual(['lesson_assignments']);
  });

  it('deleteAssignment removes from the same table', async () => {
    const res = await deleteAssignment('a1');
    expect(res.error).toBeNull();
    expect(fromCalls).toEqual(['lesson_assignments']);
  });

  it('never routes any assignment operation through the dropped tables', async () => {
    await createAssignment({ classroom_id: 'c1', lesson_id: 'l1', teacher_id: 't1' });
    await assignLesson('l1', 'c1');
    await updateAssignment('a1', { due_date: null });
    await deleteAssignment('a1');
    for (const dead of DEAD_TABLES) {
      expect(fromCalls).not.toContain(dead);
    }
  });
});

describe('assignment write-path module', () => {
  it('never names the dropped tables again', () => {
    const source = readFileSync(path.join(__dirname, '..', 'assignments.ts'), 'utf8');
    for (const dead of DEAD_TABLES) {
      expect(source).not.toContain(dead);
    }
  });
});
