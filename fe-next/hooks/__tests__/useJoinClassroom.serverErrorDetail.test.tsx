/**
 * The join route now says WHY it 500'd (`detail`). The hook must hand that
 * tag to the caller so `student_join_failed` can carry it as
 * `server_error_detail` — and a fetch that never reached the server must say
 * so (`client_network`), because today both are the same opaque
 * `server_error`.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/utils/logger', () => ({
  default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), log: vi.fn() },
}));
vi.mock('@/utils/supabase/client', () => ({
  createClient: () => ({
    auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }) },
  }),
}));
vi.mock('@/lib/education/guestStudent', () => ({
  signInAsGuestStudent: vi.fn(),
  waitForProfile: vi.fn(),
}));
vi.mock('@/lib/education/joinGuestPreflight', () => ({ runGuestJoinPreflight: vi.fn(async () => null) }));

import { useJoinClassroom } from '../useJoinClassroom';

describe('useJoinClassroom — server error detail passthrough', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('a 500 with a detail hands the detail back', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Failed to join classroom', detail: 'membership_insert:57014' }),
    });
    const { result } = renderHook(() => useJoinClassroom());
    const res = await result.current.joinClassroom('ABC123');
    expect(res.success).toBe(false);
    expect(res.code).toBeUndefined();
    expect(res.serverErrorDetail).toBe('membership_insert:57014');
  });

  it('a fetch that throws (network) is tagged client_network', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    const { result } = renderHook(() => useJoinClassroom());
    const res = await result.current.joinClassroom('ABC123');
    expect(res.success).toBe(false);
    expect(res.serverErrorDetail).toBe('client_network');
  });

  it('a 500 without a detail leaves the field off', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Failed to join classroom' }),
    });
    const { result } = renderHook(() => useJoinClassroom());
    const res = await result.current.joinClassroom('ABC123');
    expect(res.success).toBe(false);
    expect(res.serverErrorDetail).toBeUndefined();
  });
});
