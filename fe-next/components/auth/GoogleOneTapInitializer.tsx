'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigation } from '@/contexts/NavigationContext';
import { isNative } from '@/utils/platform';
import { isOneTapBlockedPath, oneTapMayPrompt } from '@/lib/auth/oneTapGate';
import { useConsentDecided } from '@/hooks/useConsentDecided';
import { isLandingPath } from '@/lib/i18n/isLandingPath';
import { yieldToPaint } from '@/lib/perf/yieldToPaint';
import { isAuthClientConfigured } from '@/lib/auth/loadAuthClient';
import {
  ensureGoogleIdInitialized,
  shouldEnableGoogleOneTap,
  type GoogleIdServices,
} from '@/lib/auth/googleOneTap';
import { gsiClientSrc } from '@/lib/auth/gsiSrc';
import {
  SIGNUP_PROMPT_ACTIVE_EVENT,
  shouldSuppressOneTapForSignupFunnel,
  type SignupPromptActiveDetail,
} from '@/lib/auth/signupPromptCoordination';

/** Pointer-only: PSI/Lighthouse scroll must not pull GSI (~100KiB) into the LCP window. */
const LANDING_GSI_EVENTS = ['pointerdown', 'keydown', 'touchstart'] as const;

function cancelOneTapPrompt(): void {
  const google = (window as unknown as { google?: GoogleIdServices }).google;
  try {
    google?.accounts?.id?.cancel?.();
  } catch {
    // GIS may throw if never initialized — safe to ignore.
  }
}

/**
 * Headless initializer for Google One Tap / Sign In With Google on the WEB.
 *
 * Why this exists: `signInWithOAuth` redirects through `<ref>.supabase.co`, so
 * Google's consent screen shows the Supabase domain. One Tap mints the ID token
 * in-page against our JS origin and we exchange it via `signInWithIdToken`, so
 * Google shows OUR domain — free, no custom domain, no redirect. The native app
 * already uses the same `signInWithIdToken` path (utils/nativeOAuth.ts).
 *
 * Mounted once globally; the existing redirect buttons remain as a fallback.
 *
 * UX: One Tap used to stack on the cookie sheet, so #1046 held GIS back until
 * `useConsentDecided()` was true. That flag only flips when the visitor CLICKS
 * Accept or Decline — ignoring the bar blocked One Tap forever, and signups fell
 * from 6-21/day to 0 the day after it shipped. The same #1046 removed the cause:
 * the bar is now a compact bottom strip (90px desktop / 151px at 390x844,
 * measured on lexiclash.live 2026-09-18) and One Tap renders top-right, so they
 * no longer overlap. Do not re-add a consent gate here without also giving it a
 * release path that does not require a click.
 *
 * t_da22db9a: also never stack One Tap on the post-game soft-sheet. After
 * consent, both used to fire in the same idle/1.5s window; cancel + suppress
 * when the growth signup funnel owns the session.
 */
export default function GoogleOneTapInitializer() {
  const { isAuthenticated } = useAuth();
  const { language } = useLanguage();
  const pathname = usePathname();
  const { isInGame } = useNavigation();
  const inGameRef = useRef(isInGame);
  inGameRef.current = isInGame;
  const consentDecided = useConsentDecided();
  const consentRef = useRef(consentDecided);
  consentRef.current = consentDecided;
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const promptedRef = useRef(false);
  // Landing (`/` `/en`): same class as the deleted AdSense loader — GSI was
  // unused-JS #1 on mobile PSI (102 KiB transfer). Wait for a real key/pointer
  // so PageSpeed cannot compile it during LCP. Nested routes keep lazyOnload.
  const deferForPsi = isLandingPath(pathname ?? '');
  const [landingGsiArmed, setLandingGsiArmed] = useState(!deferForPsi);

  useEffect(() => {
    if (!deferForPsi || landingGsiArmed) return;
    const opts = { capture: true, passive: true } as const;
    // Mounting the GSI <Script> inside pointerdown was part of the /he INP long task.
    const arm = () => yieldToPaint(() => setLandingGsiArmed(true));
    for (const type of LANDING_GSI_EVENTS) window.addEventListener(type, arm, opts);
    return () => {
      for (const type of LANDING_GSI_EVENTS) window.removeEventListener(type, arm, opts);
    };
  }, [deferForPsi, landingGsiArmed]);

  const enabled = shouldEnableGoogleOneTap({
    isNativePlatform: isNative(),
    clientId,
    supabaseConfigured: isAuthClientConfigured(),
    isAuthenticated,
    pathname,
  });

  const initOneTap = useCallback(async () => {
    if (promptedRef.current || !clientId || inGameRef.current) return;
    const isPhone = window.matchMedia?.('(max-width: 639px)').matches ?? false;
    if (!oneTapMayPrompt({ isPhone, consentDecided: consentRef.current })) return;
    // Post-game funnel owns auth — do not prompt One Tap over soft-sheet.
    if (shouldSuppressOneTapForSignupFunnel()) return;
    const google = (window as unknown as { google?: GoogleIdServices }).google;
    if (!google?.accounts?.id) return;
    promptedRef.current = true;

    await ensureGoogleIdInitialized(google, clientId);
    // Re-check after idle/init — soft-sheet may have opened meanwhile.
    if (shouldSuppressOneTapForSignupFunnel() || inGameRef.current) {
      cancelOneTapPrompt();
      return;
    }
    google.accounts.id.prompt();
  }, [clientId]);

  // Cancel a live One Tap when the growth signup sheet opens.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPromptActive = (event: Event) => {
      const detail = (event as CustomEvent<SignupPromptActiveDetail>).detail;
      if (detail?.active) {
        cancelOneTapPrompt();
      }
    };
    window.addEventListener(SIGNUP_PROMPT_ACTIVE_EVENT, onPromptActive);
    return () => window.removeEventListener(SIGNUP_PROMPT_ACTIVE_EVENT, onPromptActive);
  }, []);

  // A phone visitor who answers the cookie bar after the script loaded gets the prompt now.
  useEffect(() => {
    if (consentDecided) void initOneTap();
  }, [consentDecided, initOneTap]);

  // A sign-in sheet over a live board covers the keyboard and controls.
  useEffect(() => {
    if (isInGame) cancelOneTapPrompt();
  }, [isInGame]);

  // Do NOT gate the Script mount on signup-funnel suppress (that reads localStorage
  // and would hydrate-mismatch). Suppress is enforced inside initOneTap + cancel.
  if (!enabled) return null;
  // Fullscreen game routes: GSI (~100KiB) was unused JS #1 on /singleplayer PSI.
  // One Tap is not useful over the board; GoogleSignInButton still loads GSI on demand.
  if (isOneTapBlockedPath(pathname) || isInGame) return null;
  if (deferForPsi && !landingGsiArmed) return null;

  // hl on the script URL controls GSI's rendered language (see GoogleSignInButton) —
  // without it, One Tap falls back to the browser/OS locale instead of the site's.
  return (
    <Script
      src={gsiClientSrc(language)}
      // lazyOnload: the gsi client + its iframe + Google Sans font (~200KB,
      // plus main-thread init) were competing with LCP on the landing page.
      // One Tap appearing a few seconds later is an acceptable tradeoff.
      strategy="lazyOnload"
      onReady={() => {
        // Defer the actual prompt into an idle window so Google's iframe/font
        // injection never lands inside the critical rendering path.
        const ric: (cb: () => void) => void = window.requestIdleCallback
          ? (cb) => window.requestIdleCallback(cb, { timeout: 4000 })
          : (cb) => { setTimeout(cb, 2000); };
        ric(() => { void initOneTap(); });
      }}
    />
  );
}
