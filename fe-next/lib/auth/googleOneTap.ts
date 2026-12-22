import { AUTH_CLIENT_LOAD_FAILED_EVENT, AuthClientLoadError, loadAuthClient } from '@/lib/auth/loadAuthClient';
import logger from '@/utils/logger';
import { trackSignupFailed } from '@/utils/growthTracking';
import { isIdentityTaken, isLiveRoomPage, noteClassSave, readClassSave } from '@/lib/education/classSave';
import { stripLocalePrefix } from '@/lib/perf/heavyGamePath';

/**
 * Google One Tap / Sign In With Google (web).
 *
 * This is the in-page ID-token flow: Google Identity Services mints an ID token
 * against our JavaScript origin and we hand it straight to Supabase via
 * `signInWithIdToken`. Unlike `signInWithOAuth`, there is NO browser redirect
 * through `<ref>.supabase.co`, so Google's consent UI shows OUR domain.
 *
 * The native (Capacitor) app already uses `signInWithIdToken` in
 * `utils/nativeOAuth.ts`; this is the equivalent for the web surface.
 */

type AuthClientLike = {
  signInWithIdToken: (args: {
    provider: 'google';
    token: string;
    nonce?: string;
  }) => Promise<{ data: { session: unknown } | null; error: { message: string } | null }>;
  getSession?: () => Promise<{
    data: { session: { user?: { is_anonymous?: boolean } } | null };
  }>;
  linkIdentity?: (args: {
    provider: 'google';
    token: string;
    nonce?: string;
  }) => Promise<{ data: { session: unknown } | null; error: { message: string; code?: string } | null }>;
  refreshSession?: () => Promise<unknown>;
};

export interface OneTapNonce {
  /** Sent to Supabase (`signInWithIdToken`) — compared against the hash in the ID token. */
  rawNonce: string;
  /** SHA-256 hex of the raw nonce — sent to Google (`initialize({ nonce })`). */
  hashedNonce: string;
}

export interface OneTapExchangeResult {
  success: boolean;
  error?: string;
  /** This Google account already has its own LexiClash account, so it cannot be added to the class guest. */
  accountExists?: true;
}

/**
 * Generate a nonce pair for the One Tap flow.
 * Google embeds `hashedNonce` in the issued ID token; Supabase re-hashes the
 * `rawNonce` we pass and verifies it matches — preventing token replay.
 */
export async function generateOneTapNonce(): Promise<OneTapNonce> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const rawNonce = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawNonce));
  const hashedNonce = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return { rawNonce, hashedNonce };
}

/** Fired when a Google ID-token exchange fails, so the surface that asked can say so. */
export const GOOGLE_AUTH_FAILED_EVENT = 'lc:google-auth-failed';

/**
 * Exchange a Google credential (ID token) for a Supabase session.
 * On success, Supabase fires `SIGNED_IN`, which the existing
 * `onAuthStateChange` listener propagates — identical to every other login.
 *
 * An anonymous classroom session must be linked, not replaced. `signInWithIdToken`
 * drops the class user and opens a different account. `linkIdentity` keeps the
 * same user id, so the live room and the score stay theirs. When that Google
 * account already exists the link can never work: in a live room, or when the
 * guest was promised their score would come along, we say so and stop. Anywhere
 * else the tap signs them in to that account.
 */
export async function exchangeGoogleOneTapCredential(
  credential: string,
  rawNonce: string,
  authOverride?: AuthClientLike | null,
): Promise<OneTapExchangeResult> {
  try {
    const auth = authOverride === undefined ? (await loadAuthClient()).supabase?.auth : authOverride;
    if (!auth) {
      return { success: false, error: 'Supabase not configured' };
    }

    if (auth.getSession && auth.linkIdentity) {
      const { data: sessionData } = await auth.getSession();
      if (sessionData.session?.user?.is_anonymous === true) {
        const linked = await auth.linkIdentity({
          provider: 'google',
          token: credential,
          nonce: rawNonce,
        });
        // linkIdentity's overloads return either an OAuth redirect or a session.
        // The id-token call is the session one; narrow before reading it.
        const linkedSession = (linked.data as { session?: unknown } | null)?.session;
        if (isIdentityTaken(linked.error)) {
          if (isLiveRoomPage() || readClassSave() === 'later') {
            noteClassSave('exists');
            return { success: false, error: linked.error?.message, accountExists: true };
          }
        } else if (linked.error || !linkedSession) {
          return { success: false, error: linked.error?.message ?? 'Could not save this class account' };
        }
        if (!linked.error) {
          await auth.refreshSession?.();
          return { success: true };
        }
      }
    }

    const { data, error } = await auth.signInWithIdToken({
      provider: 'google',
      token: credential,
      nonce: rawNonce,
    });

    if (error) {
      return { success: false, error: error.message };
    }
    if (!data?.session) {
      return { success: false, error: 'No session created' };
    }
    return { success: true };
  } catch (err) {
    if (err instanceof AuthClientLoadError && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(AUTH_CLIENT_LOAD_FAILED_EVENT));
    }
    return { success: false, error: err instanceof Error ? err.message : 'Sign in failed' };
  }
}

/** Shape of the Google Identity Services credential callback response. */
export interface GoogleCredentialResponse {
  credential?: string;
}

interface OneTapCallbackDeps {
  rawNonce: string;
  onSuccess: () => void;
  onError: (message: string, accountExists?: true) => void;
  /** GIS invoked the callback without a credential (user cancelled / closed). */
  onCancel?: () => void;
  exchange?: (credential: string, rawNonce: string) => Promise<OneTapExchangeResult>;
}

/**
 * Build the GIS credential callback. Kept pure (exchange injectable) so the
 * sign-in wiring is unit-tested; the hook just feeds Google's response in.
 */
export function createOneTapCallback({
  rawNonce,
  onSuccess,
  onError,
  onCancel,
  exchange = exchangeGoogleOneTapCredential,
}: OneTapCallbackDeps): (response: GoogleCredentialResponse) => Promise<void> {
  return async (response: GoogleCredentialResponse) => {
    if (!response?.credential) {
      onCancel?.();
      return;
    }
    const result = await exchange(response.credential, rawNonce);
    if (result.success) {
      onSuccess();
    } else {
      onError(result.error ?? 'Sign in failed', result.accountExists);
    }
  };
}

/** Minimal shape of the global `window.google.accounts.id` we depend on. */
export interface GoogleIdServices {
  accounts: {
    id: {
      initialize: (config: Record<string, unknown>) => void;
      prompt: (listener?: (notification: unknown) => void) => void;
      /** Cancels a visible / pending One Tap prompt (no-op if none). */
      cancel?: () => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

let idInitialized = false;

/**
 * `google.accounts.id.initialize` is a GLOBAL singleton — the last call wins.
 * One Tap (prompt) and the rendered button must therefore share ONE init with a
 * single nonce + callback. This initializes exactly once per page load; both the
 * One Tap initializer and the Sign-In button call it before prompt()/renderButton().
 * Success flows through Supabase `SIGNED_IN` (AuthContext), so the callback needs
 * no per-caller success wiring.
 */
export async function ensureGoogleIdInitialized(
  google: GoogleIdServices | null | undefined,
  clientId: string,
): Promise<void> {
  if (idInitialized) return;
  if (!google?.accounts?.id) return;

  const { rawNonce, hashedNonce } = await generateOneTapNonce();
  const callback = createOneTapCallback({
    rawNonce,
    onSuccess: () => logger.log('[GoogleAuth] sign-in successful'),
    onError: (message, accountExists) => {
      logger.debug('[GoogleAuth] sign-in failed:', message);
      trackSignupFailed('gsi_exchange_error', { message });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(GOOGLE_AUTH_FAILED_EVENT, { detail: { message, accountExists } }));
      }
    },
    onCancel: () => trackSignupFailed('gsi_cancel'),
  });

  google.accounts.id.initialize({
    client_id: clientId,
    callback: (response: GoogleCredentialResponse) => void callback(response),
    nonce: hashedNonce,
    use_fedcm_for_prompt: true,
    auto_select: false,
    cancel_on_tap_outside: true,
  });
  idInitialized = true;
}

/** Test-only: reset the one-time init latch. */
export function __resetGoogleIdInitForTests(): void {
  idInitialized = false;
}

export interface OneTapEnableInput {
  isNativePlatform: boolean;
  clientId: string | undefined;
  supabaseConfigured: boolean;
  isAuthenticated: boolean;
  pathname?: string | null;
}

// Parents open the report from a shared link with no account; a sign-in prompt there reads as a broken page.
const SIGN_IN_FREE_PREFIXES = ['/report'] as const;

export function isSignInFreePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = stripLocalePrefix(pathname);
  return SIGN_IN_FREE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/**
 * One Tap is a WEB-only enhancement. Native uses the SDK; authenticated users
 * don't need it; it requires a Google web client id + a configured Supabase.
 */
export function shouldEnableGoogleOneTap(input: OneTapEnableInput): boolean {
  return (
    !isSignInFreePath(input.pathname) &&
    !input.isNativePlatform &&
    !!input.clientId &&
    input.supabaseConfigured &&
    !input.isAuthenticated
  );
}
