import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { signInGuestWithRetry } from '../guestSignInRetry';

const refused = { data: { user: null, session: null }, error: { status: 429, code: 'over_request_rate_limit', message: 'Request rate limit reached for 10.0.0.1' } };
const broken = { data: { user: null, session: null }, error: { status: 500, code: 'unexpected_failure', message: 'Database error for Dana' } };
const ok = { data: { user: { id: 'g1' }, session: { access_token: 'tok' } }, error: null };

const clientWith = (signInAnonymously: ReturnType<typeof vi.fn>) => ({ auth: { signInAnonymously } }) as unknown as SupabaseClient;

describe('signInGuestWithRetry', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps trying after a rate limit and signs the student in', async () => {
    const signIn = vi.fn().mockResolvedValueOnce(refused).mockResolvedValueOnce(refused).mockResolvedValue(ok);
    const onWait = vi.fn();
    const done = signInGuestWithRetry(clientWith(signIn), 'Dana', { onWait });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await done).toEqual({ user: { id: 'g1' }, accessToken: 'tok' });
    expect(signIn).toHaveBeenCalledTimes(3);
    expect(onWait).toHaveBeenCalled();
  });

  it('waits longer each time and spreads a class out', async () => {
    const waits = async (random: number) => {
      vi.spyOn(Math, 'random').mockReturnValue(random);
      const at: number[] = [];
      const start = Date.now();
      const signIn = vi.fn(async () => { at.push(Date.now() - start); return at.length < 4 ? refused : ok; });
      const done = signInGuestWithRetry(clientWith(signIn), '!!!');
      await vi.advanceTimersByTimeAsync(120_000);
      await done;
      vi.restoreAllMocks();
      return at.slice(1).map((t, i) => t - at[i]);
    };
    const early = await waits(0);
    const late = await waits(0.99);
    expect(early[1]).toBeGreaterThan(early[0]);
    expect(early[2]).toBeGreaterThan(early[1]);
    expect(late[0]).toBeGreaterThan(early[0] + 1000);
  });

  it('outlasts a class of 40 on a used-up allowance of five sign-ins a minute', async () => {
    const start = Date.now();
    const signIn = vi.fn(async () => (Date.now() - start < 8 * 60_000 ? refused : ok));
    const done = signInGuestWithRetry(clientWith(signIn), 'Dana');
    await vi.advanceTimersByTimeAsync(20 * 60_000);
    expect(await done).toMatchObject({ accessToken: 'tok' });
  });

  it('gives up with a bounded tag, never the raw message', async () => {
    const signIn = vi.fn().mockResolvedValue(refused);
    const done = signInGuestWithRetry(clientWith(signIn), 'Dana');
    await vi.advanceTimersByTimeAsync(20 * 60_000);
    expect(await done).toEqual({ detail: 'guest_sign_in:rate_limited' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not retry any other refusal', async () => {
    const signIn = vi.fn().mockResolvedValue(broken);
    expect(await signInGuestWithRetry(clientWith(signIn), 'Dana')).toEqual({ detail: 'guest_sign_in:other' });
    expect(signIn).toHaveBeenCalledTimes(1);
  });

  it('stops at once when the student leaves the wait', async () => {
    const signIn = vi.fn().mockResolvedValue(refused);
    const leave = new AbortController();
    const done = signInGuestWithRetry(clientWith(signIn), 'Dana', { signal: leave.signal });
    await vi.advanceTimersByTimeAsync(100);
    leave.abort();
    expect(await done).toEqual({ detail: 'guest_sign_in:rate_limited' });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(signIn).toHaveBeenCalledTimes(1);
  });
});
