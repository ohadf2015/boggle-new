/**
 * `student_join_failed reason=server_error` was a dead end: 56 events in 7
 * days and nothing on them said what the server actually hit. When the join
 * route tells the client WHY (its bounded `detail`), that tag must ride the
 * failure event as `server_error_detail` — and only then; other reasons stay
 * exactly as they were.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const captureMock = vi.fn();
vi.mock('@/lib/analytics/lazyPosthog', () => ({
  default: {
    capture: (...args: unknown[]) => captureMock(...args),
    register: vi.fn(),
    __loaded: true,
  },
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import { trackEduClassroomJoin } from '../telemetry';

beforeEach(() => {
  captureMock.mockClear();
});

describe('trackEduClassroomJoin — server_error_detail', () => {
  it('a server_error with a detail rides student_join_failed as server_error_detail', () => {
    trackEduClassroomJoin({
      result: 'server_error',
      attemptedCode: 'ABC123',
      source: 'typed_code',
      serverErrorDetail: 'membership_insert:57014',
    });
    expect(captureMock).toHaveBeenLastCalledWith('student_join_failed', {
      reason: 'server_error',
      code_length: 6,
      code_charset: 'alphanumeric',
      source: 'typed_code',
      server_error_detail: 'membership_insert:57014',
    });
  });

  it('failures without a detail stay bare — no undefined property', () => {
    trackEduClassroomJoin({ result: 'invalid_code', attemptedCode: 'AB1' });
    const [, props] = captureMock.mock.calls.find(([name]) => name === 'student_join_failed')!;
    expect(props).not.toHaveProperty('server_error_detail');
  });
});
