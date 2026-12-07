const single = vi.fn();
const getSession = vi.fn(async () => ({ data: { session: { access_token: 'tok' } } }));

vi.mock('@supabase/ssr', () => ({
  createBrowserClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ single }) }) }),
    auth: { onAuthStateChange: vi.fn(), getSession },
  }),
}));

describe('getProfile', () => {
  beforeEach(() => {
    vi.resetModules();
    single.mockReset();
    getSession.mockClear();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:54321');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('keeps the PostgREST code so a missing row reaches the profile auto-create', async () => {
    single.mockResolvedValue({
      data: null,
      error: { code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object' },
    });
    const { getProfile } = await import('../supabase');

    const { error } = await getProfile('u1');

    expect(error).toEqual({ code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object' });
    // A real missing row must stay a single read so auto-create still sees PGRST116.
    expect(single).toHaveBeenCalledTimes(1);
    expect(getSession).not.toHaveBeenCalled();
  });

  it('reads again after a lock abort, once the session read has settled', async () => {
    // GIVEN the first read died inside getSession (Safari stole the navigator lock)
    // before any HTTP request, which postgrest reports as data:null and an empty code
    single
      .mockResolvedValueOnce({
        data: null,
        error: {
          message: 'NavigatorLockAcquireTimeoutError: Lock "lock:sb" was released because another request stole it',
          code: '',
        },
      })
      .mockResolvedValueOnce({ data: { id: 'u1', username: 'Maya' }, error: null });
    const { getProfile } = await import('../supabase');

    const { data, error } = await getProfile('u1');

    expect(getSession).toHaveBeenCalledTimes(1);
    expect(single).toHaveBeenCalledTimes(2);
    expect(data).toEqual({ id: 'u1', username: 'Maya' });
    expect(error).toBeNull();
  });
});
