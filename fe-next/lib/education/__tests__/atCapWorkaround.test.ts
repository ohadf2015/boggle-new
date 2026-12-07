import { describe, it, expect } from 'vitest';
import { classCreatedWhileAtStudentCap, AT_CAP_WORKAROUND_MS } from '@/lib/education/atCapWorkaround';

const AT = '2026-12-03T06:00:00Z';
const CREATED = Date.parse('2026-12-03T07:00:00Z');

describe('classCreatedWhileAtStudentCap', () => {
  it('is true when a class is created within 24h of a student_cap impression', () => {
    expect(
      classCreatedWhileAtStudentCap([{ at: AT, placement: 'student_cap_dashboard' }], CREATED),
    ).toBe(true);
  });

  it('ignores a class-limit impression and a student_cap impression older than 24h', () => {
    const old = new Date(CREATED - AT_CAP_WORKAROUND_MS - 1000).toISOString();
    expect(
      classCreatedWhileAtStudentCap(
        [
          { at: AT, placement: 'class_limit_modal' },
          { at: old, placement: 'student_cap_classroom_card' },
        ],
        CREATED,
      ),
    ).toBe(false);
  });
});
