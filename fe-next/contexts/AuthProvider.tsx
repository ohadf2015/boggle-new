'use client';

import React, { useEffect, useMemo, useRef, ReactNode } from 'react';
import { setSentryUser, clearSentryUser } from '@/utils/sentry';
import { syncAuthAnalyticsTransition } from '@/utils/authAnalytics';
import { consumePendingSignupCompletion, consumeSignupSource, isRecentAccount, isSignupCounted, maybeTrackSignupCompleted, setAnalyticsIdentity } from '@/utils/growthTracking';
import { consumeShownSurface, resolveSignupSource } from '@/lib/auth/signupSurface';
import { markAuthProviderMounted } from '@/lib/auth/authProviderMounted';
import { persistProfileAttribution } from '@/utils/profileAttribution';
import { emailSignupNeedsCatchup, metaString, signupMethod } from '@/lib/auth/signupAttributionApply';
import { markFreshSignup } from '@/lib/retention/accountFirstGame';
import { shouldCountSignupTransition } from './auth/signupCountability';
import type { AuthContextValue } from './auth/authTypes';
import { AuthContext } from './AuthContext';

// Hooks value-import @supabase/ssr (gotrue). This module is loaded only via
// dynamic import() from DeferredAuthProvider — never a static import of the
// landing EssentialProviders chunk.
import {
  useAuthState,
  useComputedAuthValues,
  usePendingDailyResult,
  useProfileManagement,
  useCrossTabSync,
  useAuthInitialization,
  useClearAuthState,
} from './auth';

// Evaluating this module means the gotrue chunk is already in memory.
// Analytics may attach a bearer token after this; before it, landing PSI
// must not import @/lib/supabase.
markAuthProviderMounted();

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * AuthProvider - Central authentication context provider
 *
 * Composes multiple specialized hooks to provide complete auth functionality:
 * - useAuthState: Core state management (user, profile, rankedProgress)
 * - usePendingDailyResult: Handles pending daily challenge submissions
 * - useProfileManagement: Profile CRUD operations
 * - useCrossTabSync: Cross-tab auth synchronization
 * - useAuthInitialization: Auth lifecycle and Supabase subscription
 */
export function AuthProvider({ children }: AuthProviderProps): React.ReactElement {
  // Core auth state
  const authState = useAuthState();
  const { user, profile, rankedProgress, loading, isSupabaseEnabled, userIdRef, lastVisibleTimeRef, setters } =
    authState;

  // Mounted ref for cleanup safety
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Pending daily result submission
  const { submitPendingDailyResult } = usePendingDailyResult();

  // Profile management
  const { fetchUserData, setupProfile, updateUserProfile, refreshProfile } = useProfileManagement({
    user,
    setters,
    submitPendingDailyResult,
  });

  // Clear auth state helper
  const clearAuthState = useClearAuthState(setters);

  // Cross-tab synchronization
  useCrossTabSync({
    userIdRef,
    setters,
    fetchUserData,
    clearAuthState,
    isMountedRef,
  });

  // Auth initialization and lifecycle
  useAuthInitialization({
    userIdRef,
    lastVisibleTimeRef,
    setters,
    fetchUserData,
  });

  // Computed auth values
  const {
    canPlayRanked,
    gamesUntilRanked,
    isAuthenticated,
    isGuest,
    isAdmin,
    isBetaTester,
    canSeeInWorkModes,
    isTeacher,
    needsProfileCustomization,
  } = useComputedAuthValues(user, profile, rankedProgress);

  // Sync user context with Sentry and PostHog.
  // Gated through syncAuthAnalyticsTransition so guest pageviews don't emit
  // spurious user_logged_out events (was firing 1:1 with $pageview on /he).
  const wasAuthenticatedRef = useRef(false);
  const wasAnonymousRef = useRef(false);
  useEffect(() => {
    if (user && profile) {
      setSentryUser(user, profile);
      // Stamp authed identity onto analytics events so the admin game log shows
      // real player names (analytics_events is anonymous without this).
      setAnalyticsIdentity(user.id, profile.display_name ?? profile.username);
      const docLang = typeof document !== 'undefined' ? document.documentElement.lang : '';
      const navLang =
        typeof navigator !== 'undefined' ? navigator.language?.split('-')[0] ?? '' : '';
      const locale = docLang || navLang || 'en';
      const wasGuest = !wasAuthenticatedRef.current;
      // Classroom join is already "authenticated". The signup is the moment
      // that anonymous session becomes a real account, not the join.
      const fromAnonymous = wasAnonymousRef.current && user.is_anonymous !== true;
      wasAnonymousRef.current = user.is_anonymous === true;
      wasAuthenticatedRef.current = syncAuthAnalyticsTransition({
        wasAuthenticated: wasAuthenticatedRef.current,
        identify: {
          userId: user.id,
          displayName: profile.display_name ?? profile.username,
          isAdmin,
          isTeacher,
          locale,
          email: user.email ?? null,
          isTestAccount: profile.is_test_account === true,
        },
      });
      // Resolve pending signup-prompt funnel only on guest → authed flips.
      // Re-identifies of an already-authed user must not re-fire completion.
      //
      // t_b6131f7d: anonymous Supabase sessions (classroom guest students
      // minted by signInAnonymously) are NOT signups — they get no
      // signup_completed, no attribution write and no account_first_game
      // goal. They have a profiles row and a <1h-old
      // account, so without this guard they passed every freshness check.
      if (shouldCountSignupTransition({ wasGuest, fromAnonymous, user })) {
        // Unconditional canonical emit so PostHog "Signup Completed" goal
        // can attribute *any* signup source (header / menu / onboarding /
        // post-game prompt). Source disambiguator is read from the pending
        // sessionStorage key so the prompt path keeps its attribution.
        const pending =
          typeof window !== 'undefined'
            ? sessionStorage.getItem('lexiclash_signup_funnel_pending') ||
              localStorage.getItem('lexiclash_signup_funnel_pending')
            : null;
        const meta = (user.user_metadata ?? null) as Record<string, unknown> | null;
        // Click latch wins. If the Google tap never fired a click, the surface
        // remembered at shown time still rides the OAuth return (session + local).
        const source = resolveSignupSource({
          latched: consumeSignupSource(),
          shown: consumeShownSurface(),
          stashed: metaString(meta, 'signup_surface'),
          funnelPending: pending,
        });
        const recent = isRecentAccount(user.created_at, Date.now());
        // Re-fire-proof: only fires for a *just-created* account, deduped per
        // user per device. A restored session on cold load (returning user)
        // resets `wasGuest` to true via the in-memory ref, but its account is
        // not recent and/or already counted, so no spurious signup is emitted.
        // An anonymous classroom account is hours or days old when the student
        // links Google. That link is the signup; the dedupe still fires once.
        const newSignup =
          (recent || fromAnonymous) &&
          maybeTrackSignupCompleted({
            userId: user.id,
            createdAt: user.created_at,
            source,
            recentWindowMs: fromAnonymous ? Number.MAX_SAFE_INTEGER : undefined,
          }) &&
          isSignupCounted(user.id);
        consumePendingSignupCompletion();
        // t_a80f937b / t_9eb9ad5f: persist first-touch + surface. Email confirms
        // older than the 1h client window still POST when this signup stashed
        // signup_surface in user_metadata — the server emits growth:signup_completed
        // once and ignores old accounts that never stashed it.
        if (recent || fromAnonymous || emailSignupNeedsCatchup(user)) {
          void persistProfileAttribution(source, { metadata: meta, newSignup: newSignup ? { method: signupMethod(user) } : null });
        }
        if (recent || fromAnonymous) {
          // Arm the once-per-account first-game goal. Never blocks auth.
          markFreshSignup(user, source);
        }
        // Allowlist bridge: if this email was pre-approved for teacher access, consume the entry.
        if (user?.email) {
          fetch('/api/education/consume-allowlist', { method: 'POST' }).catch(() => {});
        }
        // Auto-friend the inviter if a `?ref=<username>` was captured from an
        // invite link before this signup. Dynamic import avoids a hard cycle
        // between AuthContext and friends utilities. Result is dispatched as a
        // DOM event so any mounted page (friends/PageClient) can show an
        // i18n-aware toast.
        void (async () => {
          try {
            const [{ consumePendingInviteRef }, friendsApi] = await Promise.all([
              import('@/utils/inviteRef'),
              import('@/utils/friends'),
            ]);
            const result = await consumePendingInviteRef({
              searchUsers: friendsApi.searchUsers,
              sendFriendRequest: friendsApi.sendFriendRequest,
            });
            if (!result) return;
            if (typeof window !== 'undefined') {
              window.dispatchEvent(
                new CustomEvent('lc:invite-replay', { detail: result })
              );
            }
          } catch {
            // best-effort — never block auth flow
          }
        })();
      }
    } else {
      setAnalyticsIdentity(null);
      if (wasAuthenticatedRef.current) {
        clearSentryUser();
      }
      wasAnonymousRef.current = false;
      wasAuthenticatedRef.current = syncAuthAnalyticsTransition({
        wasAuthenticated: wasAuthenticatedRef.current,
        identify: null,
      });
    }
  }, [user, profile, isAdmin, isTeacher]);

  // Memoize the context value to prevent unnecessary re-renders of all consumers
  const value: AuthContextValue = useMemo(
    () => ({
      // State
      user,
      profile,
      rankedProgress,
      loading,
      isSupabaseEnabled,

      // Computed
      isAuthenticated,
      isGuest,
      isAdmin,
      isBetaTester,
      canSeeInWorkModes,
      isTeacher,
      canPlayRanked,
      gamesUntilRanked,
      needsProfileCustomization,

      // Actions
      setupProfile,
      updateProfile: updateUserProfile,
      refreshProfile,
    }),
    [
      user,
      profile,
      rankedProgress,
      loading,
      isSupabaseEnabled,
      isAuthenticated,
      isGuest,
      isAdmin,
      isBetaTester,
      canSeeInWorkModes,
      isTeacher,
      canPlayRanked,
      gamesUntilRanked,
      needsProfileCustomization,
      setupProfile,
      updateUserProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
