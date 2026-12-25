// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * @supabase/ssr keeps ONE browser client per page: the first createBrowserClient call decides its
 * options for everyone. The socket builds its client through utils/supabase/client before the auth
 * chunk loads lib/supabase, so on every page the options that counted were the ones without
 * freshFetch. In the Android app each Supabase read was then answered from the WebView's HTTP
 * cache: an approved teacher kept the profile from before the approval (Dec 21: sent back to the
 * access page 7 times) and quick start kept an empty class list and made a class on every tap.
 */
describe('browser Supabase clients read fresh, whichever is created first', () => {
  const fetchStub = vi.fn();

  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://unit.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');
    fetchStub.mockReset();
    fetchStub.mockImplementation(async () => new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchStub);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const cacheOfLastRead = () => (fetchStub.mock.calls.at(-1)?.[1] as RequestInit | undefined)?.cache;

  it('given the socket client is created first, then the profile read skips the HTTP cache', async () => {
    const { createClient } = await import('@/utils/supabase/client');
    createClient();
    const { supabase } = await import('@/lib/supabase');

    await supabase!.from('profiles').select('user_role').eq('id', 'teacher-1');

    expect(fetchStub).toHaveBeenCalled();
    expect(cacheOfLastRead()).toBe('no-store');
  });

  it('given only the socket client, then its own reads skip the HTTP cache', async () => {
    const { createClient } = await import('@/utils/supabase/client');

    await createClient().from('classrooms').select('id').eq('teacher_id', 'teacher-1');

    expect(fetchStub).toHaveBeenCalled();
    expect(cacheOfLastRead()).toBe('no-store');
  });
});
