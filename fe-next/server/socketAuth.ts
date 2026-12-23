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
 * Tradeoff: local verify cannot detect a token revoked before its expiry.
 * Signature/spoof protection is intact (wrong-secret tokens fail to verify);
 * only revocation-detection is traded away, which is acceptable for a game socket.
 */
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

let warnedOtherKey = false;

const REUSE_MS = 15_000;
const asking = new Map<string, { since: number; answer: ReturnType<SupabaseAuthLike['auth']['getUser']> }>();

/** The join right after a connect that gave up waiting takes the answer already on its way, instead of queueing again. */
function getUserOnce(token: string, supabase: SupabaseAuthLike) {
  const running = asking.get(token);
  if (running && Date.now() - running.since < REUSE_MS) return running.answer;
  const entry = { since: Date.now(), answer: supabase.auth.getUser(token) };
  asking.set(token, entry);
  const forget = () => { if (asking.get(token) === entry) asking.delete(token); };
  entry.answer.then(forget, forget);
  return entry.answer;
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
): Promise<VerifiedSocketUser | null> {
  if (typeof token !== 'string' || !token) return null;

  // Fast path: local verify, no network.
  const local = await verifyJwtLocal(token);
  if (local) {
    return { userId: local.id, email: local.email };
  }

  // Fallback: remote verify (secret unset, or token signed elsewhere).
  if (!supabase) return null;
  try {
    const { data, error } = await Promise.race([
      getUserOnce(token, supabase),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Auth verification timed out')), timeoutMs),
      ),
    ]);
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
