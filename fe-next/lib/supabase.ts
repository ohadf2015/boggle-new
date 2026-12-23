import { createBrowserClient } from '@supabase/ssr';
import { freshFetch } from './supabaseFreshFetch';
import { navigatorLock, NavigatorLockAcquireTimeoutError, type SupabaseClient } from '@supabase/supabase-js';
import logger from '@/utils/logger';
import type { ProfileData, RankedProgress } from '@/contexts/auth/authTypes';
import { broadcastSignedOut } from '@/utils/crossTabAuthSync';
import { captureUserLoggedOut } from '@/utils/authAnalytics';
import { locales } from './i18n';
import { isNative } from '@/utils/platform';
import { nativeOAuthNext, rememberAuthOrigin } from '@/lib/navigation/authReturnPath';
import { latchOAuthProvider } from '@/lib/auth/oauthProviderLatch';
import { rememberSignInEmail } from '@/lib/auth/emailLinkMemory';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  logger.warn('Supabase credentials not configured. Auth features will be disabled.');
}

// A stolen lock leaves the work running, so its caller gets that result instead of a
// rejection (auth-js rethrows a raw AbortError when even its steal-back lock is stolen).
// An ifAvailable probe (timeout 0, the refresh tick) stolen before it started just wasn't available.
export async function stealSafeLock<R>(name: string, acquireTimeout: number, fn: () => Promise<R>): Promise<R> {
  if (typeof navigator === 'undefined' || !navigator.locks?.request) return await fn();
  const started: { work?: Promise<R> } = {};
  try {
    return await navigatorLock(name, acquireTimeout, () => (started.work = fn()));
  } catch (e) {
    const stolen = (e as Error | null)?.name === 'AbortError' || e instanceof NavigatorLockAcquireTimeoutError;
    if (stolen && started.work) return await started.work;
    if (stolen && acquireTimeout === 0) throw new NavigatorLockAcquireTimeoutError(`Lock "${name}" was taken before the work started`);
    throw e;
  }
}

// Browser client using @supabase/ssr for proper cookie-based session handling
// CRITICAL: detectSessionInUrl must be false to prevent race condition in auth callback
// When true (default), Supabase auto-detects and exchanges the auth code in background,
// which races with our manual exchangeCodeForSession() call in the callback page.
export const supabase: SupabaseClient | null = supabaseUrl && supabaseAnonKey
  ? createBrowserClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        detectSessionInUrl: false,
        flowType: 'pkce',
        lock: stealSafeLock,
      },
      // Reads must never come from the Android WebView's cache-first HTTP cache (see supabaseFreshFetch).
      global: { fetch: freshFetch() },
    })
  : null;

// Helper to get the current locale from the URL path
function getCurrentLocale(): string | null {
  if (typeof window === 'undefined') return null;
  const pathSegments = window.location.pathname.split('/').filter(Boolean);
  const firstSegment = pathSegments[0];
  if (firstSegment && locales.includes(firstSegment)) {
    return firstSegment;
  }
  return null;
}

// Capture the page the user triggered auth from, so the callback can send them back.
function getAuthNextPath(): string | null {
  if (typeof window === 'undefined') return null;
  const { pathname, search } = window.location;
  if (!pathname || pathname.includes('/auth/callback')) return null;
  if (!search?.includes('auth_error=')) return pathname + (search || '');
  const params = new URLSearchParams(search);
  params.delete('auth_error');
  params.delete('reason');
  return pathname + (params.size ? `?${params}` : '');
}

function appendNextParam(url: URL): string {
  const next = getAuthNextPath();
  rememberAuthOrigin(next);
  if (next) url.searchParams.set('next', next);
  return url.toString();
}

/** Always carries a query: the email template appends the token to it with "&". */
function emailCallbackUrl(email: string): string {
  rememberSignInEmail(email);
  const origin = isNative() ? 'https://www.lexiclash.live' : window.location.origin;
  const url = new URL(`/${getCurrentLocale() || 'en'}/auth/callback`, origin);
  appendNextParam(url);
  if (!url.search) url.searchParams.set('next', '/');
  return url.toString();
}

function nativeCallbackUrl(currentLocale: string | null): string {
  const { pathname, search } = window.location;
  rememberAuthOrigin(pathname + (search || ''));
  const next = nativeOAuthNext(pathname, search);
  const query = new URLSearchParams({ ...(currentLocale && { locale: currentLocale }), ...(next && { next }) }).toString();
  return 'lexiclash://auth/callback' + (query ? `?${query}` : '');
}

// Auth helper functions
// NOTE: For mobile (Capacitor), use performMobileOAuth() from utils/mobileOAuth.ts
// instead of these functions directly. The useOAuthSignIn hook handles this automatically.
export async function signInWithGoogle({ leaveGuest = false }: { leaveGuest?: boolean } = {}) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };

  const locale = getCurrentLocale() || 'en';
  const redirectTo = isNative()
    ? nativeCallbackUrl(getCurrentLocale())
    : appendNextParam(new URL(`/${locale}/auth/callback`, window.location.origin));
  latchOAuthProvider('google');

  const guest = !isNative() && (await supabase.auth.getSession()).data.session?.user?.is_anonymous === true;
  if (!guest) return supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });

  // A class device is shared: Google asks whose account it is instead of taking the one signed in last.
  const credentials = { provider: 'google' as const, options: { redirectTo, queryParams: { prompt: 'select_account' } } };
  // Google is added to the user they already are, which keeps their score. A link that fails changes nothing.
  return leaveGuest ? supabase.auth.signInWithOAuth(credentials) : supabase.auth.linkIdentity(credentials);
}

export async function signInWithDiscord() {
  if (!supabase) return { error: { message: 'Supabase not configured' } };

  const locale = getCurrentLocale() || 'en';
  const redirectUrl = isNative()
    ? nativeCallbackUrl(getCurrentLocale())
    : appendNextParam(new URL(`/${locale}/auth/callback`, window.location.origin));
  latchOAuthProvider('discord');

  return supabase.auth.signInWithOAuth({
    provider: 'discord',
    options: { redirectTo: redirectUrl }
  });
}

/** Supabase calls Microsoft Entra ID "azure"; the email scope is needed for the address to come back. */
export async function signInWithMicrosoft() {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const locale = getCurrentLocale() || 'en';
  latchOAuthProvider('azure');
  return supabase.auth.signInWithOAuth({
    provider: 'azure',
    options: { scopes: 'email', redirectTo: appendNextParam(new URL(`/${locale}/auth/callback`, window.location.origin)) },
  });
}

export async function signUpWithEmail(
  email: string,
  password: string,
  opts?: { intendedRole?: 'teacher' | 'student' | null },
) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };

  const currentLocale = getCurrentLocale();
  const redirectUrl = emailCallbackUrl(email);

  // t_a80f937b / t_9eb9ad5f: stash first-touch + surface + language + role in
  // user metadata so handle_new_user() stamps the profile at insert. The
  // confirm link opens in a different browser (no localStorage, no
  // sessionStorage latch). signup_surface is always set so the row is not
  // an unattributed email signup.
  const [{ getFirstTouchAttribution }, meta, { waitForGrDistinctId }] = await Promise.all([
    import('@/utils/utmCapture'),
    import('@/lib/auth/emailSignupMeta'),
    import('@/utils/growthRadarMirror'),
  ]);
  const attributionData = meta.buildEmailSignupMetadata({
    firstTouch: getFirstTouchAttribution(),
    signupSurface: meta.peekClientSignupSurface(),
    language: meta.readStoredSignupLanguage() || currentLocale,
    intendedRole: opts?.intendedRole ?? null,
    // Wait for lazyOnload gr.js so a confirm in another browser still carries
    // the pre-signup visitor id. Null if the tracker never writes one.
    grDistinctId: await waitForGrDistinctId(),
  });

  return supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl,
      data: attributionData,
    },
  });
}

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  rememberAuthOrigin(getAuthNextPath());

  return supabase.auth.signInWithPassword({
    email,
    password,
  });
}

export async function signInWithMagicLink(email: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };

  // Magic links open in the device browser on native — use OTP instead
  const { isNative } = await import('@/utils/platform');
  if (isNative()) {
    return sendOtpCode(email);
  }

  latchOAuthProvider('email');
  const redirectUrl = emailCallbackUrl(email);

  return supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectUrl,
    },
  });
}

/**
 * Send OTP code to email (mobile-friendly alternative to magic link)
 * The user types the 6-digit code in-app; the link in the same email still needs somewhere to land
 */
export async function sendOtpCode(email: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };

  return supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: emailCallbackUrl(email),
    },
  });
}

/**
 * Verify OTP code entered by user
 * On success, Supabase sets the session automatically
 */
export async function verifyOtpCode(email: string, token: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };

  return supabase.auth.verifyOtp({
    email,
    token,
    type: 'email',
  });
}

/**
 * Resend the signup confirmation email for an account that hasn't verified yet.
 * Used by gated flows (e.g. teacher access) that require a verified email.
 */
export async function resendEmailVerification(email: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };

  const redirectUrl = emailCallbackUrl(email);

  return supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: redirectUrl },
  });
}

export async function signOut() {
  if (!supabase) return { error: { message: 'Supabase not configured' } };

  // Emit on the user-initiated path only — system-driven token refresh
  // failures and cross-tab oscillation must not pollute the conversion
  // funnel (was firing 6.5×/user before this guard).
  captureUserLoggedOut();

  // Broadcast sign out to other tabs before signing out
  // This ensures other tabs clear their state immediately
  broadcastSignedOut();

  // Use global scope to sign out from all tabs/sessions
  return supabase.auth.signOut({ scope: 'global' });
}

export async function getSession() {
  if (!supabase) return { data: { session: null } };
  return supabase.auth.getSession();
}

export async function getUser() {
  if (!supabase) return { data: { user: null } };
  return supabase.auth.getUser();
}

// Profile helpers
type ProfileResult = { data: ProfileData | null; error: { message: string; code?: string } | null };

/**
 * Profile field selectors to reduce over-fetching
 * Use the minimal selector needed for your view
 */
export const PROFILE_SELECTS = {
  // Minimal fields for display (avatars, cards, leaderboards)
  minimal: 'id, display_name, avatar_config',
  // Overview fields for profile cards and summaries
  overview: 'id, username, display_name, avatar_config, total_games, total_score, current_level, player_title',
  // Game-related stats for results and stats pages
  stats: 'id, display_name, total_games, total_score, total_words, casual_games, casual_wins, ranked_games, ranked_wins, ranked_mmr, peak_mmr, longest_word, longest_word_length, total_xp, current_level, player_title, achievement_counts, total_time_played, prestige_level, prestige_multiplier, practice_graduated_at',
  // Auth and settings fields
  settings: 'id, username, display_name, avatar_config, avatar_customized, has_customized_profile, player_style, player_style_modal_shown_at, is_admin, is_test_account, country_code, daily_email_subscribed, timezone, birth_year, social_features_override, holiday_key',
  // Full profile (use sparingly - only when all fields needed)
  full: 'id, username, display_name, avatar_config, avatar_customized, has_customized_profile, total_games, total_score, total_words, casual_games, casual_wins, ranked_games, ranked_wins, ranked_mmr, peak_mmr, longest_word, longest_word_length, total_xp, current_level, player_title, is_admin, is_test_account, total_hints_used, free_hints_available, country_code, created_at, updated_at, achievement_counts, total_time_played, total_coins, lifetime_coins_earned, daily_email_subscribed, timezone, gift_modal_dismissed_at, prestige_level, prestige_multiplier, prestige_unlocks, lifetime_xp, blast_access, is_beta_tester, practice_graduated_at, birth_year, social_features_override, player_style, player_style_modal_shown_at, user_role, holiday_key'
} as const;

export type ProfileSelectType = keyof typeof PROFILE_SELECTS;

/**
 * A coded PostgREST answer (missing row, bad JWT) is the server's word.
 * An empty code is a client abort: Safari stole the navigator lock inside
 * getSession, or the fetch never left, and postgrest reports that as
 * data:null with code ''. That is not a missing profile.
 */
function isClientAbortMiss(
  data: unknown,
  error: { message: string; code?: string } | null
): boolean {
  if (data) return false;
  if (!error) return true;
  return !error.code;
}

async function queryProfile(userId: string, select: ProfileSelectType): Promise<ProfileResult> {
  const result = await supabase!
    .from('profiles')
    .select(PROFILE_SELECTS[select])
    .eq('id', userId)
    .single();
  return {
    data: result.data as ProfileData | null,
    error: result.error ? { message: result.error.message, code: result.error.code } : null,
  };
}

/**
 * Get profile with specific field selection to reduce over-fetching
 * @param userId - User ID to fetch
 * @param select - Which field set to fetch (default: 'full' for backward compatibility)
 */
export async function getProfile(userId: string, select: ProfileSelectType = 'full'): Promise<ProfileResult> {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const first = await queryProfile(userId, select);
  if (!isClientAbortMiss(first.data, first.error)) return first;
  // The first read died before the request was sent. Wait until a session
  // read finishes (that is the lock the abort was fighting), then read once more.
  try {
    await supabase.auth.getSession();
  } catch {
    // Lock still settling. The second query acquires it again.
  }
  return queryProfile(userId, select);
}

export async function updateProfile(userId: string, updates: Partial<ProfileData>): Promise<ProfileResult> {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const write = () => supabase!.from('profiles').update(updates).eq('id', userId).select().single();
  let result = await write();
  // Same lock abort as getProfile: the write never left, so sending it once more is safe.
  if (isClientAbortMiss(result.data, result.error)) {
    try {
      await supabase.auth.getSession();
    } catch {
      // Lock still settling. The second write acquires it again.
    }
    result = await write();
  }
  return { data: result.data as ProfileData | null, error: result.error ? { message: result.error.message } : null };
}

export async function createProfile(profile: Partial<ProfileData>): Promise<ProfileResult> {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const result = await supabase
    .from('profiles')
    .insert(profile)
    .select()
    .single();
  return { data: result.data as ProfileData | null, error: result.error ? { message: result.error.message } : null };
}


// Leaderboard helpers - used by backend and hooks
export async function getLeaderboard(limit = 100, offset = 0) {
  if (!supabase) return { data: [], error: { message: 'Supabase not configured' } };
  return supabase
    .from('leaderboard')
    .select('id, player_id, username, display_name, total_score, games_played, games_won, ranked_mmr, rank_position, total_xp, current_level')
    .order('total_score', { ascending: false })
    .range(offset, offset + limit - 1);
}

export async function getUserRank(userId: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  return supabase
    .from('leaderboard')
    .select('rank_position, total_score, games_played')
    .eq('player_id', userId)
    .maybeSingle();
}

// Guest token helpers - used by backend

export async function getGuestToken(tokenHash: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  return supabase
    .from('guest_tokens')
    .select('id, token_hash, stats, claimed_by, created_at, updated_at')
    .eq('token_hash', tokenHash)
    .is('claimed_by', null)
    .maybeSingle();
}

// Used by backend and components/views/ResultsPage.tsx
export async function updateGuestStats(tokenHash: string, stats: Record<string, any>) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  return supabase
    .from('guest_tokens')
    .update({ stats })
    .eq('token_hash', tokenHash)
    .is('claimed_by', null)
    .select()
    .single();
}

export async function claimGuestToken(tokenHash: string, userId: string) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  return supabase
    .from('guest_tokens')
    .update({ claimed_by: userId })
    .eq('token_hash', tokenHash)
    .select()
    .single();
}

// Ranked progress helpers
type RankedProgressResult = { data: RankedProgress | null; error: { message: string } | null };

export async function getRankedProgress(userId: string): Promise<RankedProgressResult> {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } };
  const result = await supabase
    .from('ranked_progress')
    .select('id, player_id, casual_games_played, unlocked_at')
    .eq('player_id', userId)
    .maybeSingle();

  // Map player_id to user_id to match RankedProgress interface
  if (result.data) {
    return {
      data: {
        user_id: result.data.player_id,
        casual_games_played: result.data.casual_games_played,
        unlocked_at: result.data.unlocked_at,
      },
      error: null,
    };
  }
  return { data: null, error: result.error ? { message: result.error.message } : null };
}

export async function isSupabaseConfigured(): Promise<boolean> {
  return !!supabase;
}


// Coin management functions
export interface CoinSyncResult {
  success: boolean;
  newBalance?: number;
  error?: string;
}

/**
 * Sync coins to the database (add coins to user's balance)
 * Proxied through /api/coins for server-side validation and audit trail.
 * Server determines userId from session cookie - no client-side userId needed.
 */
export async function syncCoinsToDatabase(
  _userId: string,
  amount: number,
  reason: string,
  metadata?: Record<string, string | number>
): Promise<CoinSyncResult> {
  if (amount <= 0) return { success: false, error: 'Amount must be positive' };

  try {
    const res = await fetch('/api/coins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, reason, metadata }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      // Rate-limits are policy-driven, not bugs — don't ship them to Sentry.
      if (data.error === 'TOO_MANY_REQUESTS' || res.status === 429) {
        logger.debug('Coin sync rate-limited:', data.error);
      } else {
        logger.error('Coin sync API error:', data.error);
      }
      return { success: false, error: data.error || 'Failed to sync coins' };
    }

    return { success: true, newBalance: data.newBalance };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error';
    logger.error('Coin sync error:', error);
    return { success: false, error };
  }
}

/**
 * Spend coins from user's balance (deduct coins)
 * Proxied through /api/coins for server-side validation and audit trail.
 * Server determines userId from session cookie - no client-side userId needed.
 */
export async function spendCoinsFromDatabase(
  _userId: string,
  amount: number,
  reason: string,
  metadata?: Record<string, string | number>
): Promise<CoinSyncResult> {
  if (amount <= 0) return { success: false, error: 'Amount must be positive' };

  try {
    const res = await fetch('/api/coins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: -amount, reason, metadata }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      logger.error('Coin spend API error:', data.error);
      return { success: false, error: data.error || 'Failed to spend coins' };
    }

    return { success: true, newBalance: data.newBalance };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error };
  }
}

/**
 * Get user's coin balance from database
 * Proxied through /api/coins for server-side auth.
 */
export async function getDatabaseCoinBalance(_userId: string): Promise<{ coins: number; lifetime: number } | null> {
  try {
    const { getWithAuth } = await import('@/utils/authFetch');
    const res = await getWithAuth('/api/coins');
    if (!res.ok) return null;

    const data = await res.json();
    return {
      coins: data.coins || 0,
      lifetime: data.lifetime || 0,
    };
  } catch {
    return null;
  }
}
