import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const single = vi.fn();
const getSession = vi.fn(async () => ({ data: { session: { access_token: 'tok' } } }));

vi.mock('@supabase/ssr', () => ({
  createBrowserClient: () => ({
    from: () => ({ update: () => ({ eq: () => ({ select: () => ({ single }) }) }) }),
    auth: { onAuthStateChange: vi.fn(), getSession },
  }),
}));

describe('updateProfile', () => {
  beforeEach(() => {
    vi.resetModules();
    single.mockReset();
    getSession.mockClear();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:54321');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('Given Safari stole the auth lock before the save left, When saving, Then it saves once more after the session settles', async () => {
    single
      .mockResolvedValueOnce({ data: null, error: { message: 'NavigatorLockAcquireTimeoutError: lock stolen', code: '' } })
      .mockResolvedValueOnce({ data: { id: 'u1', country_code: 'JP' }, error: null });
    const { updateProfile } = await import('../supabase');

    const { data, error } = await updateProfile('u1', { country_code: 'JP' });

    expect(getSession).toHaveBeenCalledTimes(1);
    expect(single).toHaveBeenCalledTimes(2);
    expect(data).toEqual({ id: 'u1', country_code: 'JP' });
    expect(error).toBeNull();
  });

  it('Given the server rejected the save, When saving, Then it is not retried', async () => {
    single.mockResolvedValue({ data: null, error: { message: 'permission denied', code: '42501' } });
    const { updateProfile } = await import('../supabase');

    const { error } = await updateProfile('u1', { country_code: 'JP' });

    expect(single).toHaveBeenCalledTimes(1);
    expect(error?.message).toBe('permission denied');
  });
});
