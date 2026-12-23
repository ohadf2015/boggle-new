/**
 * Tests for verifySocketToken — the shared socket-handshake auth policy.
 *
 * Root cause it fixes: the socket handshake used remote `supabase.auth.getUser(token)`
 * on every connect/reconnect. Supabase Auth `/user` was saturated (~2-3s p50, 29s tail),
 * so every MP connection blocked seconds. Local HS256 verify is sub-ms and removes the
 * round-trip; remote is kept only as a fallback (secret unset / foreign token).
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { SignJWT } from 'jose';

const TEST_SECRET = 'test-secret-for-socket-auth-needs-32-chars';

beforeAll(() => {
  process.env.SUPABASE_JWT_SECRET = TEST_SECRET;
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://proj.supabase.co';
});

async function makeToken(secret: string, claims: Record<string, unknown>, exp = '1h'): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(exp)
    .setIssuer('https://proj.supabase.co/auth/v1')
    .setAudience('authenticated')
    .sign(key);
}

/** Minimal supabase stub exposing only auth.getUser. */
function stubSupabase(getUser: (token: string) => Promise<unknown>) {
  return { auth: { getUser: vi.fn(getUser) } };
}

describe('verifySocketToken', () => {
  it('returns null for missing token without touching remote', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const supabase = stubSupabase(async () => ({ data: { user: null }, error: null }));
    const result = await verifySocketToken(undefined, supabase as never);
    expect(result).toBeNull();
    expect(supabase.auth.getUser).not.toHaveBeenCalled();
  });

  it('verifies a valid token LOCALLY without any remote call (the fix)', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const supabase = stubSupabase(async () => {
      throw new Error('remote should not be called on local hit');
    });
    const token = await makeToken(TEST_SECRET, { sub: 'user-abc', email: 'p@q.com', role: 'authenticated' });
    const result = await verifySocketToken(token, supabase as never);
    expect(result).toEqual({ userId: 'user-abc', email: 'p@q.com' });
    expect(supabase.auth.getUser).not.toHaveBeenCalled();
  });

  it('falls back to remote when local verify misses (foreign-signed token)', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const foreign = await makeToken('a-totally-different-secret-32-characters', { sub: 'user-xyz' });
    const supabase = stubSupabase(async () => ({
      data: { user: { id: 'user-xyz', email: 'remote@x.com' } },
      error: null,
    }));
    const result = await verifySocketToken(foreign, supabase as never);
    expect(result).toEqual({ userId: 'user-xyz', email: 'remote@x.com' });
    expect(supabase.auth.getUser).toHaveBeenCalledTimes(1);
  });

  it('returns null when remote fallback finds no user', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const foreign = await makeToken('another-different-secret-32-characters!!', { sub: 'nope' });
    const supabase = stubSupabase(async () => ({ data: { user: null }, error: { message: 'invalid' } }));
    const result = await verifySocketToken(foreign, supabase as never);
    expect(result).toBeNull();
  });

  it('returns null (no throw) when remote fallback hangs past timeout', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const foreign = await makeToken('yet-another-different-secret-32-charsss!!', { sub: 'slow' });
    const supabase = stubSupabase(() => new Promise(() => {})); // never resolves
    const result = await verifySocketToken(foreign, supabase as never, 50);
    expect(result).toBeNull();
  });

  it('returns null when local misses and no supabase client is available', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const foreign = await makeToken('sixth-distinct-secret-32-characters!!!!!', { sub: 'noclient' });
    const result = await verifySocketToken(foreign, null, 50);
    expect(result).toBeNull();
  });
});

describe('verifySocketToken, the answer that comes after the player is in', () => {
  const later = () => new Promise((resolve) => setTimeout(resolve, 20));
  const answering = (error: unknown) => stubSupabase(async () => ({ data: { user: null }, error }));

  it.each([
    ['a deleted account', { code: 'user_not_found' }],
    ['a banned account', { code: 'user_banned' }],
    ['a signed-out session', { name: 'AuthSessionMissingError' }],
  ])('%s is let in, then refused, and stays refused on the redial and on join', async (who, error) => {
    const { verifySocketToken } = await import('../socketAuth');
    const token = await makeToken(TEST_SECRET, { sub: who });
    const onRefused = vi.fn();
    expect(await verifySocketToken(token, answering(error) as never, 50, onRefused)).toMatchObject({ userId: who });
    await vi.waitFor(() => expect(onRefused).toHaveBeenCalledTimes(1));
    expect(await verifySocketToken(token, answering(error) as never)).toBeNull();
  });

  it.each([
    ['a rate limit', async () => ({ data: { user: null }, error: { status: 429, code: 'over_request_rate_limit' } })],
    ['an outage', async () => ({ data: { user: null }, error: { status: 503, name: 'AuthRetryableFetchError' } })],
    ['a wrong service key', async () => ({ data: { user: null }, error: { status: 401 } })],
    ['a lost connection', async () => { throw new Error('fetch failed'); }],
  ])('%s says nothing about the account, so nobody is dropped', async (what, getUser) => {
    const { verifySocketToken } = await import('../socketAuth');
    const token = await makeToken(TEST_SECRET, { sub: what });
    const onRefused = vi.fn();
    const supabase = stubSupabase(getUser);
    await verifySocketToken(token, supabase as never, 50, onRefused);
    await later();
    expect(supabase.auth.getUser).toHaveBeenCalledTimes(1);
    expect(onRefused).not.toHaveBeenCalled();
    expect(await verifySocketToken(token, supabase as never)).toMatchObject({ userId: what });
  });

  it('asks five at a time, and asks about everybody', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    let open = 0;
    let most = 0;
    const supabase = stubSupabase(async () => {
      most = Math.max(most, ++open);
      await new Promise((resolve) => setTimeout(resolve, 2));
      open--;
      return { data: { user: { id: 'x' } }, error: null };
    });
    const tokens = await Promise.all(Array.from({ length: 30 }, (_, i) => makeToken(TEST_SECRET, { sub: `crowd-${i}` })));
    await Promise.all(tokens.map((token) => verifySocketToken(token, supabase as never, 50, () => {})));
    await vi.waitFor(() => expect(supabase.auth.getUser).toHaveBeenCalledTimes(30));
    expect(most).toBe(5);
  });

  it('a join after a check that ran out of time takes the answer on its way, and asks once', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    const foreign = await makeToken('signed-with-some-other-key-32-characters', { sub: 'slow-ana' });
    const supabase = stubSupabase(() => new Promise((resolve) => setTimeout(resolve, 60, { data: { user: { id: 'slow-ana' } }, error: null })));
    expect(await verifySocketToken(foreign, supabase as never, 20)).toBeNull();
    expect(await verifySocketToken(foreign, supabase as never, 500)).toMatchObject({ userId: 'slow-ana' });
    expect(supabase.auth.getUser).toHaveBeenCalledTimes(1);
    await verifySocketToken(foreign, supabase as never, 500);
    expect(supabase.auth.getUser).toHaveBeenCalledTimes(2);
  });

  it('a token that is not text is refused, not thrown on', async () => {
    const { verifySocketToken } = await import('../socketAuth');
    expect(await verifySocketToken({ a: 1 } as never, null)).toBeNull();
  });
});
