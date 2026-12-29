'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { AuthClientLoadError, loadAuthClient } from '@/lib/auth/loadAuthClient';
import { isMicrosoftSsoEnabled } from '@/components/auth/shared/authModalProviders';
import { isNative } from '@/utils/platform';
import logger from '@/utils/logger';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackSignupFailed, trackSignupPromptClicked } from '@/utils/growthTracking';

export type OAuthSignInProvider = 'google' | 'discord' | 'apple' | 'microsoft';

/** A redirect that never happens gives the button back after this long. */
const REDIRECT_GIVE_UP_MS = 10_000;

// Runs after the error is on screen; a tracker failure must not replace it.
function reportRedirectFailure(source: string | undefined, message: string): void {
  try {
    trackSignupFailed('oauth_redirect_error', { source, message });
  } catch (e) {
    logger.debug('[useOAuthSignIn] signup_failed tracking threw', e);
  }
}

interface UseOAuthSignInOptions {
  /** Callback before redirect (e.g., to store pending data) */
  onBeforeRedirect?: () => void;
  /** Callback on error */
  onError?: (error: string) => void;
  /** Callback on successful sign-in (for native OAuth which doesn't redirect) */
  onSuccess?: () => void;
  /**
   * Force browser-based OAuth even on mobile
   * Useful if native OAuth is not configured or for specific providers
   */
  forceBrowserOAuth?: boolean;
  /**
   * Signup-prompt surface that served this tap (e.g. 'first_win_sheet'). Emits `signup_prompt_clicked` { source } at tap time —
   * closes the mid-funnel blind spot between prompt_shown and
   * signup_completed (t_da22db9a).
   */
  analyticsSource?: string;
}

interface UseOAuthSignInReturn {
  signIn: (provider: OAuthSignInProvider) => Promise<void>;
  loadingProvider: string | null;
  error: string | null;
  clearError: () => void;
  /** Whether native OAuth is available (for Google/Apple) */
  nativeOAuthAvailable: boolean;
}

/**
 * Hook for handling OAuth sign-in with Google, Discord, and Apple
 * Extracts common sign-in logic from auth modals
 *
 * Authentication flow priority:
 * 1. Native SDK (Google/Apple only) - Best UX, no browser involved
 * 2. In-app browser (Chrome Custom Tabs/SFSafariViewController) - Fallback for mobile
 * 3. Standard redirect - Web browsers
 *
 * Native OAuth:
 * - Uses platform-native sign-in dialogs (no browser)
 * - Exchanges ID token with Supabase via signInWithIdToken()
 * - Available for Google (iOS/Android) and Apple (iOS only)
 *
 * Browser OAuth:
 * - Uses in-app browser on mobile (Capacitor)
 * - Uses standard redirect on web
 * - Required for Discord (no native SDK)
 */
export function useOAuthSignIn(options: UseOAuthSignInOptions = {}): UseOAuthSignInReturn {
  const { onBeforeRedirect, onError, onSuccess, forceBrowserOAuth = false, analyticsSource } = options;
  const { t } = useLanguage();

  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nativeOAuthAvailable, setNativeOAuthAvailable] = useState(false);
  const giveUp = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Initialize native OAuth on mount (for mobile platforms)
  useEffect(() => {
    if (isNative() && !forceBrowserOAuth) {
      import('@/utils/nativeOAuth')
        .then(({ initializeNativeOAuth }) => initializeNativeOAuth())
        .then(success => {
          setNativeOAuthAvailable(success);
          if (success) {
            logger.log('[useOAuthSignIn] Native OAuth initialized successfully');
          }
        })
        .catch(err => logger.error('[useOAuthSignIn] Native OAuth failed to load:', err));
    }
  }, [forceBrowserOAuth]);

  // Coming back with the browser's Back button can restore this page as it was left, still busy.
  useEffect(() => {
    const onReturn = (e: PageTransitionEvent) => {
      if (e.persisted) setLoadingProvider(null);
    };
    window.addEventListener('pageshow', onReturn);
    return () => {
      window.removeEventListener('pageshow', onReturn);
      clearTimeout(giveUp.current);
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const signIn = useCallback(async (provider: OAuthSignInProvider) => {
    clearTimeout(giveUp.current);
    setLoadingProvider(provider);
    setError(null);
    let leavingPage = false;

    // Tap telemetry before any early-return path (native/cancel/apple-web all
    // return early — the click still happened and the funnel needs it).
    if (analyticsSource) {
      trackSignupPromptClicked(analyticsSource);
    }

    try {
      if (provider === 'microsoft' && (!isMicrosoftSsoEnabled() || isNative())) {
        const msErr = t('errors.microsoftSignInUnavailable');
        setError(msErr);
        onError?.(msErr);
        return;
      }

      // Call before redirect callback (e.g., to store pending game data)
      onBeforeRedirect?.();

      // Check if we should use native OAuth
      // Native OAuth is available for Google (iOS/Android) and Apple (iOS only)
      const nativeOAuth = isNative() ? await import('@/utils/nativeOAuth') : null;
      const nativeAvail = nativeOAuth?.isNativeOAuthAvailable() ?? false;
      const canUseNativeOAuth = !forceBrowserOAuth &&
        nativeAvail &&
        (provider === 'google' || provider === 'apple');

      logger.log(`[useOAuthSignIn] provider=${provider} native=${isNative()} nativeOAuthAvail=${nativeAvail} canUseNative=${canUseNativeOAuth} forceBrowser=${forceBrowserOAuth}`);

      // PRIORITY 1: Native SDK OAuth (best UX - no browser)
      if (canUseNativeOAuth && nativeOAuth) {
        logger.log(`[useOAuthSignIn] Using native OAuth for ${provider}`);
        const nativeResult = await nativeOAuth.performNativeOAuth(provider);

        if (nativeResult.success) {
          // Native OAuth completed successfully - session is already set
          // No redirect needed, call success callback
          onSuccess?.();
          return;
        }

        // If native OAuth failed, show the error (don't silently fall through to browser)
        if (nativeResult.error && !nativeResult.error.includes('cancel')) {
          logger.debug(`[useOAuthSignIn] Native OAuth failed: ${nativeResult.error}`);
          setError(`Native auth error: ${nativeResult.error}`);
          return;
        } else if (nativeResult.error?.includes('cancel')) {
          // User cancelled - don't fall back, just clear loading state
          setError(null);
          return;
        }

        // Unexpected result shape — log for debugging, show generic error to user
        logger.error(`[useOAuthSignIn] Unexpected native OAuth result: ${JSON.stringify(nativeResult)}`);
        setError(t('errors.signInFailedRetry'));
        return;
      }

      // PRIORITY 2: In-app browser OAuth on mobile (Capacitor)
      // This opens OAuth in SFSafariViewController (iOS) or Custom Tabs (Android)
      // and returns to the app via deep link instead of staying in external browser
      if (isNative()) {
        // Discord and fallback for Google/Apple when native SDK not available
        if (provider === 'discord' || provider === 'google') {
          logger.log(`[useOAuthSignIn] Using in-app browser OAuth for ${provider}`);
          const { performMobileOAuth } = await import('@/utils/mobileOAuth');
          const mobileResult = await performMobileOAuth(provider);
          if (!mobileResult.success) {
            const errorMessage = mobileResult.error || 'Mobile sign in failed';
            setError(errorMessage);
            onError?.(errorMessage);
          }
          // On success, deep link handler will catch the callback and navigate to auth/callback
          return;
        }

        // Apple on Android - not supported natively, and browser OAuth requires
        // additional configuration. Show appropriate error.
        if (provider === 'apple') {
          const errorMessage = t('errors.appleSignInIosOnly');
          setError(errorMessage);
          onError?.(errorMessage);
          return;
        }
      }

      // PRIORITY 3: Web flow - standard Supabase OAuth redirect
      if (provider === 'apple') {
        // Apple OAuth on web requires additional setup
        // For now, only support on iOS via native SDK
        const appleErr = t('errors.appleSignInIosOnly');
        setError(appleErr);
        onError?.(appleErr);
        return;
      }

      const client = await loadAuthClient();
      let result;
      switch (provider) {
        case 'google':
          result = await client.signInWithGoogle();
          break;
        case 'discord':
          result = await client.signInWithDiscord();
          break;
        case 'microsoft':
          result = await client.signInWithMicrosoft();
          break;
      }

      leavingPage = !result?.error;
      if (result?.error) {
        const sentence = t('errors.signInFailedRetry');
        setError(sentence);
        onError?.(sentence);
        reportRedirectFailure(analyticsSource, result.error.message || 'Sign in failed');
      }
      // On success, Supabase will redirect to the callback URL
    } catch (err) {
      const errorMessage = err instanceof AuthClientLoadError || (err as Error)?.name === 'ChunkLoadError'
        ? t('errors.signInFailedRetry')
        : err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
      reportRedirectFailure(analyticsSource, err instanceof Error ? err.message : String(err));
    } finally {
      // The browser takes a second or two to leave. A button that looks idle until then gets pressed again.
      if (leavingPage) giveUp.current = setTimeout(() => setLoadingProvider(null), REDIRECT_GIVE_UP_MS);
      else setLoadingProvider(null);
    }
  }, [onBeforeRedirect, onError, onSuccess, forceBrowserOAuth, analyticsSource, t]);

  return {
    signIn,
    loadingProvider,
    error,
    clearError,
    nativeOAuthAvailable,
  };
}

export default useOAuthSignIn;
