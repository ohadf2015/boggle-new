/**
 * Account-less ("guest") student identity via Supabase anonymous auth.
 *
 * A student joins a class WITHOUT an email/password account: we mint an
 * anonymous Supabase user (`signInAnonymously`) carrying the typed name in
 * metadata. The `handle_new_user` trigger reads `full_name`/`username` from
 * `raw_user_meta_data` and creates a real `profiles` row (display_name = name,
 * has_customized_profile = true) in the same insert. The anonymous user has a
 * valid `auth.uid()`, so every existing `student_id`-keyed table + RLS works
 * unchanged, and the @supabase/ssr session persists on-device.
 *
 * Persistence is DEVICE-BOUND: clearing cookies / a new device loses the
 * identity. On shared devices the student hub exposes a "start fresh" sign-out
 * so the next student is not mistaken for the previous one.
 *
 * NOTE: requires "Anonymous sign-ins" enabled on the Supabase project (Auth →
 * Providers). When disabled, `signInAnonymously` returns an error and this
 * degrades gracefully (caller surfaces it).
 */

import type { SupabaseClient, User } from '@supabase/supabase-js';

export interface GuestSignInResult {
  user: User | null;
  /** The session this browser must keep. The join route binds the membership to it. */
  accessToken: string | null;
  error: string | null;
  /** Too many sign-ins from this address just now; worth trying again later. */
  rateLimited?: boolean;
}

export function isAuthRateLimit(error: { status?: number; code?: string } | null | undefined): boolean {
  return error?.status === 429 || error?.code === 'over_request_rate_limit';
}

/** Random suffix length. 6 base36 chars ≈ 2 billion values per name. */
const GUEST_SUFFIX_LEN = 6;

/**
 * Slugify a free-text display name into a GLOBALLY UNIQUE username (or '' if
 * the name slugifies to nothing).
 *
 * The suffix is the whole point. `profiles.username` is unique across every
 * school on the platform, and this used to map a display name straight onto it
 * — so the second "Priya" anywhere in the world hit the unique index INSIDE the
 * `handle_new_user` trigger, which surfaces as a Supabase 500 ("Database error
 * creating anonymous user"). My first fix checked for that collision and
 * returned a 409, which was worse in a different way: the first Priya in a
 * brand-new classroom was told her own name was taken because a student at
 * another school had used it.
 *
 * `username` and the student's NAME were being conflated. This is an internal
 * handle; nothing student-facing renders it. The roster, banner, standings and
 * reports all resolve `display_name` first (`ClassroomStudentList` via
 * `resolveDisplayName([display_name, username])`), and `signInAsGuestStudent`
 * puts the typed name in `full_name`, which the trigger writes to
 * `display_name`. Duplicates there are harmless — two Priyas in a class is a
 * classroom, not an error.
 *
 * Empty stays empty: `signInAsGuestStudent` then omits `username` and the
 * trigger falls back to its own unique `Player_<id>` default. Inventing a
 * handle here would be a second source of truth for the same decision.
 */
export function deriveGuestUsername(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    // Leave room for the separator and suffix inside the 32-char budget.
    .slice(0, 32 - GUEST_SUFFIX_LEN - 1)
    .replace(/_+$/g, '');

  if (!base) return '';

  // `crypto.randomUUID` is not available in every runtime this module is
  // imported from, so build the suffix from random base36 digits directly.
  let suffix = '';
  while (suffix.length < GUEST_SUFFIX_LEN) {
    suffix += Math.random().toString(36).slice(2);
  }
  return `${base}-${suffix.slice(0, GUEST_SUFFIX_LEN)}`;
}

/**
 * Sign in as an anonymous guest student carrying `name` as the profile name.
 * Does NOT join a classroom — caller joins with the returned user id.
 */
export async function signInAsGuestStudent(
  supabase: SupabaseClient,
  name: string,
): Promise<GuestSignInResult> {
  const displayName = name.trim().slice(0, 40);
  if (!displayName) return { user: null, accessToken: null, error: 'NAME_REQUIRED' };

  const data: Record<string, string> = { full_name: displayName };
  const username = deriveGuestUsername(displayName);
  if (username) data.username = username;

  const { data: res, error } = await supabase.auth.signInAnonymously({ options: { data } });
  if (error) {
    return { user: null, accessToken: null, error: error.message, ...(isAuthRateLimit(error) ? { rateLimited: true } : {}) };
  }
  return {
    user: res?.user ?? null,
    accessToken: res?.session?.access_token ?? null,
    error: null,
  };
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Wait until the trigger-created `profiles` row is readable. The join RPC needs
 * only the session, but the student hub guard checks `user && profile`; awaiting
 * the row here removes the post-sign-in redirect race (same class of bug as the
 * teacher-access admin guard race).
 */
export async function waitForProfile(
  supabase: SupabaseClient,
  userId: string,
  opts: { tries?: number; delayMs?: number; timeoutMs?: number } = {},
): Promise<boolean> {
  const tries = opts.tries ?? 10;
  const delayMs = opts.delayMs ?? 150;
  // Hard deadline. `joinClassroom` awaits this BEFORE it posts to the join
  // route, so an unsettled query here means the student presses JOIN and
  // nothing happens at all — no request, no toast, no error. That is exactly
  // what a first-time guest hit on 2026-08-30: the anonymous auth user was
  // created but no membership followed, and a second press worked. The join
  // route needs only the session, so this wait is a convenience and must
  // never be able to block the join.
  const timeoutMs = opts.timeoutMs ?? 3000;
  const deadline = Date.now() + timeoutMs;

  for (let i = 0; i < tries; i++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return false;

    const query = supabase.from('profiles').select('id').eq('id', userId).maybeSingle();
    // A PostgREST call can stall through the post-sign-in token swap; race it
    // so a stuck request costs the deadline, not the whole join.
    const settled = await Promise.race([
      Promise.resolve(query).then((r) => r as { data: unknown } | null),
      sleep(remaining).then(() => null),
    ]);
    if (settled?.data) return true;
    if (settled === null) return false; // deadline won

    if (i < tries - 1 && delayMs > 0) {
      if (Date.now() + delayMs >= deadline) return false;
      await sleep(delayMs);
    }
  }
  return false;
}
