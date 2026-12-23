/**
 * Socket handshake auth policy — shared by the main and /duel namespaces.
 *
 * WHY THIS EXISTS: the handshake previously called the remote
 * `supabase.auth.getUser(token)` on EVERY connect and reconnect. Supabase Auth's
 * `/user` endpoint was saturated (~2-3s p50, 29s tail), so every MP connection
 * blocked for seconds — the measured root cause of slow room entry and slow
 * reconnects (felt as disconnects). Local HS256 verification is sub-millisecond
 * and touches no network, so it removes the round-trip from the hot path and
 * relieves the self-inflicted load on GoTrue.
 *
 * Fast path: `verifyJwtLocal` (HS256 + SUPABASE_JWT_SECRET).
 * Fallback: remote `supabase.auth.getUser(token)` — reached only when the secret
 * is unset or the token was signed with a different secret. This keeps behaviour
 * identical to the old path when the secret is absent (no regression, no auth
 * outage), and is time-boxed so a hung Auth service degrades to "no user" rather
 * than blocking the handshake forever.
 *
 * Local verify cannot see a deleted account, an auth-level ban or a signed-out
 * session, so the handshake passes `onRefused`: Supabase is still asked, but after
 * the player is let in, and a clear refusal closes the connection.
 */
import { createHash } from 'node:crypto';
import { canVerifyLocally, verifyJwtLocal } from '../lib/auth/verifyJwt';
import { socketLogger } from './logger';

export interface VerifiedSocketUser {
  userId: string;
  email?: string;
}

/** Minimal shape of the Supabase client we depend on (just auth.getUser). */
interface SupabaseAuthLike {
  auth: {
    getUser: (token: string) => Promise<{
      data: { user: { id: string; email?: string | null } | null };
      error: unknown;
    }>;
  };
}

const DEFAULT_AUTH_TIMEOUT_MS = 5000;

const REFUSAL_CODES = ['user_not_found', 'user_banned', 'session_not_found', 'bad_jwt'];
const MAX_CONFIRMING = 5;
const CONFIRM_TIMEOUT_MS = 30_000;
const MAX_REFUSED = 1000;

/** Tokens Supabase refused although their signature is good, as hashes. Without it the redial would pass again. */
const refusedTokens = new Set<string>();
const waiting: Array<() => Promise<void>> = [];
let confirming = 0;
let warnedOtherKey = false;

const tokenHash = (token: string): string => createHash('sha256').update(token).digest('base64');

/** A timeout, a rate limit or an outage says nothing about the account, so only these count. */
function isRefusal(error: unknown): boolean {
  const { name, code } = (error ?? {}) as { name?: string; code?: string };
  return name === 'AuthSessionMissingError' || (!!code && REFUSAL_CODES.includes(code));
}

const REUSE_MS = 15_000;
const asking = new Map<string, { since: number; answer: ReturnType<SupabaseAuthLike['auth']['getUser']> }>();

/** The join right after a connect that gave up waiting takes the answer already on its way, instead of queueing again. */
function getUserOnce(token: string, supabase: SupabaseAuthLike) {
  const key = tokenHash(token);
  const running = asking.get(key);
  if (running && Date.now() - running.since < REUSE_MS) return running.answer;
  const entry = { since: Date.now(), answer: supabase.auth.getUser(token) };
  asking.set(key, entry);
  const forget = () => { if (asking.get(key) === entry) asking.delete(key); };
  entry.answer.then(forget, forget);
  return entry.answer;
}

async function askSupabase(token: string, supabase: SupabaseAuthLike, timeoutMs: number) {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      getUserOnce(token, supabase),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Auth verification timed out')), timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** A few at a time: after a restart every open page asks at once. */
async function confirmNext(): Promise<void> {
  if (confirming >= MAX_CONFIRMING) return;
  const task = waiting.shift();
  if (!task) return;
  confirming++;
  await task().catch(() => {});
  confirming--;
  void confirmNext();
}

function confirmLater(token: string, supabase: SupabaseAuthLike, onRefused: () => void): void {
  waiting.push(async () => {
    const { error } = await askSupabase(token, supabase, CONFIRM_TIMEOUT_MS);
    if (!isRefusal(error)) return;
    if (refusedTokens.size >= MAX_REFUSED) refusedTokens.delete(refusedTokens.values().next().value!);
    refusedTokens.add(tokenHash(token));
    onRefused();
  });
  void confirmNext();
}

/**
 * Resolve a verified user from a handshake token, or null if the token is
 * missing/invalid. Callers decide the namespace policy (main = guest fallthrough
 * on null; duel = reject on null).
 */
export async function verifySocketToken(
  token: string | undefined,
  supabase: SupabaseAuthLike | null,
  timeoutMs: number = DEFAULT_AUTH_TIMEOUT_MS,
  onRefused?: () => void,
): Promise<VerifiedSocketUser | null> {
  if (typeof token !== 'string' || !token || refusedTokens.has(tokenHash(token))) return null;

  // Fast path: local verify, no network.
  const local = await verifyJwtLocal(token);
  if (local) {
    if (supabase && onRefused) confirmLater(token, supabase, onRefused);
    return { userId: local.id, email: local.email };
  }

  // Fallback: remote verify (secret unset, or token signed elsewhere).
  if (!supabase) return null;
  try {
    const { data, error } = await askSupabase(token, supabase, timeoutMs);
    const user = data?.user;
    if (!user) {
      socketLogger.warn({ err: (error as Error | null)?.message || 'no user' }, 'Invalid auth token');
      return null;
    }
    if (canVerifyLocally() && !warnedOtherKey) {
      warnedOtherKey = true;
      socketLogger.warn('Supabase accepts a token that SUPABASE_JWT_SECRET does not: sign-in checks are remote');
    }
    return { userId: user.id, email: user.email ?? undefined };
  } catch (err) {
    socketLogger.error({ err: (err as Error).message }, 'Auth verification error');
    return null;
  }
}

/** A sent token that failed to verify is kept apart from "no token", so a handler can say "we could not check" instead of "you are not the teacher". */
export function markSocketIdentity(
  data: Record<string, unknown>,
  token: string | undefined,
  user: VerifiedSocketUser | null,
): void {
  data.verifiedUserId = user?.userId ?? null;
  if (user?.email) data.verifiedEmail = user.email;
  data.authUnverified = !!token && !user;
}
