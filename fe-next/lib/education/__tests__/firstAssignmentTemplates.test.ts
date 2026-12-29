import { describe, it, expect, vi } from 'vitest';
import { FIRST_ASSIGNMENT_TEMPLATES, dueDateIso } from '../firstAssignmentTemplates';
import { createAssignment } from '@/lib/supabase/education/assignments';

vi.mock('@/lib/supabase/education/assignments', () => ({ createAssignment: vi.fn() }));
vi.mock('@/utils/logger', () => ({
  __esModule: true,
  default: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

const mockCreateAssignment = createAssignment as unknown as ReturnType<typeof vi.fn>;

describe('firstAssignmentTemplates', () => {

  it('formats due dates as local YYYY-MM-DD, not UTC', () => {
    expect(dueDateIso(1, new Date('2026-09-25T23:00:00'))).toBe('2026-09-26');
    expect(dueDateIso(0, new Date('2026-09-25T00:30:00'))).toBe('2026-09-25');
  });

  it('every pack has unique id and canIntegrate words', () => {
    const ids = FIRST_ASSIGNMENT_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const pack of FIRST_ASSIGNMENT_TEMPLATES) {
      expect(pack.words.every((word) => word.canIntegrate && word.word.trim().length > 0)).toBe(true);
    }
  });
});

