import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

const h = vi.hoisted(() => ({ useAuth: vi.fn(), getUser: vi.fn(), signOut: vi.fn() }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: h.useAuth }));
vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), log: vi.fn() } }));
vi.mock('@/utils/supabase/client', () => ({
  createClient: () => ({ auth: { getSession: async () => ({ data: { session: { access_token: 'old' } } }), getUser: h.getUser, signOut: h.signOut } }),
}));

import { useJoinClassroom } from '../useJoinClassroom';

const join = () => renderHook(() => useJoinClassroom()).result.current.joinClassroom('ABC234');

describe('useJoinClassroom on a device whose guest account was deleted', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.useAuth.mockReturnValue({ user: { id: 'g', is_anonymous: true } });
    // What the live route answers without a name: a plain 401, no code.
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 401, json: async () => ({ error: 'Not authenticated' }) })));
  });

  it('forgets the dead account, so the page asks for a name again', async () => {
    h.getUser.mockResolvedValue({ error: { code: 'user_not_found' } });
    expect((await join()).success).toBe(false);
    expect(h.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('keeps the session when the account still exists or the check failed', async () => {
    h.getUser.mockResolvedValueOnce({ error: null }).mockResolvedValueOnce({ error: { code: 'unexpected_failure' } });
    await join();
    await join();
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it('never signs out someone with their own account', async () => {
    h.useAuth.mockReturnValue({ user: { id: 'u', is_anonymous: false } });
    await join();
    expect(h.getUser).not.toHaveBeenCalled();
  });
});
