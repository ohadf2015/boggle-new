import type { SupabaseClient, User } from '@supabase/supabase-js';
import { signInAsGuestStudent } from './guestStudent';

export type GuestSignInDetail = 'guest_sign_in:rate_limited' | 'guest_sign_in:other';

export interface GuestSignInWait {
  /** Sign-in is rate limited and will be tried again on its own. */
  onWait?: () => void;
  /** Aborted when the student leaves the wait. */
  signal?: AbortSignal;
}

// A school shares one address, so a class can use up the sign-in allowance; it refills steadily.
const FIRST_WAIT_MS = 4_000;
const LONGEST_WAIT_MS = 30_000;
const GIVE_UP_AFTER_MS = 15 * 60_000;

function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const finish = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, ms);
    signal?.addEventListener('abort', finish);
  });
}

export async function signInGuestWithRetry(
  supabase: SupabaseClient,
  name: string,
  { onWait, signal }: GuestSignInWait = {},
): Promise<{ user: User; accessToken: string } | { detail: GuestSignInDetail }> {
  const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;
  for (let attempt = 0; ; attempt++) {
    const guest = await signInAsGuestStudent(supabase, name);
    if (signal?.aborted) return { detail: 'guest_sign_in:rate_limited' };
    if (!guest.error && guest.user && guest.accessToken) return { user: guest.user, accessToken: guest.accessToken };
    if (!guest.rateLimited) return { detail: 'guest_sign_in:other' };

    const longest = Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** attempt);
    const wait = longest / 2 + Math.random() * (longest / 2);
    if (Date.now() + wait > giveUpAt) return { detail: 'guest_sign_in:rate_limited' };
    onWait?.();
    await pause(wait, signal);
    if (signal?.aborted) return { detail: 'guest_sign_in:rate_limited' };
  }
}
