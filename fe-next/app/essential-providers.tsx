'use client';

/**
 * Essential Providers - Loaded on ALL pages
 * Keep this MINIMAL to optimize landing page performance
 *
 * ONLY include providers that are needed on EVERY page
 */

import { Suspense, useEffect, useMemo, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { ThemeProvider } from '@/utils/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { RadixDirectionProvider } from '@/components/providers/RadixDirectionProvider';
import { DeferredAuthProvider } from './deferredAuthProvider';
import { MotionConfigProvider } from '@/components/motion/MotionConfigProvider';
import { AccessibilityProvider } from '@/contexts/AccessibilityContext';
import { NavigationProvider } from '@/contexts/NavigationContext';
import { MusicProvider } from '@/contexts/MusicContext';
import { PlayerStyleProvider } from '@/contexts/PlayerStyleContext';
import { SoundEffectsProvider } from '@/contexts/SoundEffectsContext';
import { HapticsProvider } from '@/contexts/HapticsContext';
import { CoinProvider } from '@/contexts/CoinContext';
import { GameAnnouncerProvider } from '@/components/GameAnnouncer';
import { CrazyGamesProvider } from '@/components/CrazyGamesSDK';
import { Toaster } from 'react-hot-toast';
import { globalToastStyle } from '@/lib/toast/toastStyle';
import ErrorBoundary from './components/ErrorBoundary';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { AdMobProvider } from '@/contexts/AdMobContext';
import { holdFxUntilFirstUse } from '@/lib/pixiFx/SharedFxGate';
import { runWhenScrollSettles } from '@/lib/perf/runWhenScrollSettles';
import { onFirstEngagement } from '@/lib/perf/onFirstEngagement';
import { isHeavyGamePath } from '@/lib/perf/heavyGamePath';
import { usePathname } from 'next/navigation';
import { surfaceOf } from '@/lib/navigation/eduSections';
// Season claim/announcement are home-only, interaction-gated popups (never SSR/SEO
// content) — lazy-load so their ~35KB stays out of the synchronous initial parse on
// every route. ssr:false: they render nothing visible when there's nothing to claim,
// so first-paint HTML is identical (no CLS).
const SeasonClaimContainer = dynamic(
  () => import('@/components/seasons/SeasonClaimContainer').then((m) => m.SeasonClaimContainer),
  { ssr: false },
);
const SeasonAnnouncementModal = dynamic(
  () => import('@/components/seasons/SeasonAnnouncementModal').then((m) => m.SeasonAnnouncementModal),
  { ssr: false },
);
import { HomeOnlySeasonGate } from '@/components/seasons/HomeOnlySeasonGate';

// Non-first-paint leaf mounts (effect-only listeners, gated modals, native
// guards, ad banners, FX overlays) are dynamically imported with ssr:false so
// their code leaves the synchronous first-load bundle AND their mount/effects
// run after hydration instead of inside the critical hydration pass. None render
// visible UI at first paint, so ssr:false is flash-free. Visible cosy surfaces
// (CosyAmbientBackdrop, QuietCelebrationLayer) are intentionally NOT deferred —
// ssr:false on those would flash (see .claude/rules Class-5 mobile-web flash).
//
// They all share the `app-root-mounts` webpackChunkName ON PURPOSE. Each of these
// renders UNCONDITIONALLY at app root, so every one of their chunks was fetched on
// every route anyway — 12 separate requests, 12 module registrations, for code that
// always loads. Splitting buys no deferral there, it only multiplies request count,
// and a 6x-throttled load measured 113 script requests with 1113ms spent purely in
// webpack's module registry (see docs/2026-07-25-low-end-device-performance-audit.md).
// Grouping changes nothing about WHAT loads — only how many round trips it takes.
//
// Do NOT add a route-gated component to this group: sharing the name would force
// its bytes onto every route. Season* below stay separate for exactly that reason.
// The game-only gate on some members (off classroom pages) changes what renders, not what loads.
const AnchoredNativeBanner = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/ads/AnchoredNativeBanner'), { ssr: false });
const BannerCoordinatorMount = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/ads/BannerCoordinatorMount'), { ssr: false });
const AuthLinkRecovery = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/auth/AuthLinkRecovery').then(m => m.AuthLinkRecovery), { ssr: false });
const SignupPromptHost = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/auth/SignupPromptHost').then(m => m.SignupPromptHost), { ssr: false });
const PlayerStyleOnboardingWrapper = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ './components/PlayerStyleOnboardingWrapper'), { ssr: false });
const AgeGatePromptWrapper = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ './components/AgeGatePromptWrapper'), { ssr: false });
const UnlockNotifierMount = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/cosmetics/UnlockNotifierMount').then(m => m.UnlockNotifierMount), { ssr: false });
const StreakDayWatcher = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/streak/StreakDayWatcher'), { ssr: false });
const LevelUpWatcher = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/progression/LevelUpWatcher'), { ssr: false });
const IncomingPingToast = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/rivals/IncomingPingToast'), { ssr: false });
import { initUtmCapture } from '@/utils/utmCapture';
import { initConsoleOverride, initCapacitorLogFilter } from '@/utils/consoleOverride';
import { initSessionTracking } from '@/utils/sessionTracking';
import { initCrashlytics } from '@/utils/crashlytics';
import { linkLogRocketSession } from '@/utils/sentry';
import { LOGROCKET_OPTIONS } from '@/lib/analytics/logRocketOptions';
import { isPrivateScreen } from '@/components/analytics/RecordingMask';
import { recordingStopped } from '@/lib/analytics/studentScreens';
import { hasConsent } from '@/utils/cookieConsent';
import { LogRocketIdentify } from '@/components/providers/LogRocketIdentify';
import { PostHogProvider } from '@/components/providers/PostHogProvider';
import InGameAudioButton from '@/components/InGameAudioButton';
// QuietCelebrationLayer + CosyAmbientBackdrop render visible surfaces — keep
// them server-rendered (static) so they don't flash in after hydration.
import QuietCelebrationLayer from '@/components/cosy/QuietCelebrationLayer';
import CosyAmbientBackdrop from '@/components/cosy/CosyAmbientBackdrop';

const GlobalCoinEarnFx = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/animations/GlobalCoinEarnFx'), { ssr: false });
const SharedFxMount = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/animations/SharedFxMount'), { ssr: false });
const NativeSelectionGuard = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/native/NativeSelectionGuard'), { ssr: false });
const EasterEggListener = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/EasterEggListener'), { ssr: false });
import { PartyChaosGate } from '@/components/party/PartyChaosGate';
const HolidayEggsLayer = dynamic(() => import('@/components/holidays/eggs/HolidayEggsLayer'), { ssr: false });
const HiddenAchievementListener = dynamic(() => import(/* webpackChunkName: "app-root-mounts" */ '@/components/achievements/HiddenAchievementListener'), { ssr: false });


import type { TranslationData } from '@/translations/loadTranslation';
import type { Language } from '@/shared/types/game';
import { importOptional } from '@/lib/deploy/optionalImport';

interface EssentialProvidersProps {
  children: ReactNode;
  lang: Language;
  /** Pre-loaded translations for the initial language (avoids 1.26MB bundle) */
  initialTranslations?: TranslationData;
}

// Initialize UTM capture immediately on module load
let utmCaptureInitialized = false;
const initUtm = () => {
    if (utmCaptureInitialized) return;
    if (typeof window === 'undefined') return;

    utmCaptureInitialized = true;
    initUtmCapture();
};

if (typeof window !== 'undefined') {
    initUtm();
}

// Initialize console override immediately in production
let consoleOverrideInitialized = false;
const initConsole = () => {
    if (consoleOverrideInitialized) return;
    if (typeof window === 'undefined') return;

    consoleOverrideInitialized = true;
    initConsoleOverride();
    initCapacitorLogFilter();
};

if (typeof window !== 'undefined') {
    initConsole();
}

// Suppress benign ResizeObserver errors
let resizeObserverHandlerInitialized = false;
const initResizeObserverErrorHandler = () => {
    if (resizeObserverHandlerInitialized) return;
    if (typeof window === 'undefined') return;

    resizeObserverHandlerInitialized = true;
    window.addEventListener('error', (event) => {
        if (event.message?.includes('ResizeObserver loop')) {
            event.stopImmediatePropagation();
            event.preventDefault();
        }
    });
};

if (typeof window !== 'undefined') {
    initResizeObserverErrorHandler();
    // pixi.js (~195KB br) waits for the visitor's first interaction or first
    // FX spawn instead of loading with the page. SharedFxMount still requests
    // the layer after hydration; SharedFxApp.mount() waits on this gate.
    // See lib/pixiFx/SharedFxGate.ts and its fresh.perf test.
    holdFxUntilFirstUse();
}

// Lazy load LogRocket — requires analytics consent (GDPR compliance).
// Deferred to 3 seconds OR first user interaction (whichever comes first).
let logRocketInitialized = false;
const initLogRocket = () => {
    if (logRocketInitialized) return;
    if (typeof window === 'undefined' || window.location.hostname === 'localhost') return;
    if (!hasConsent('analytics')) return;
    // Checked at fire time: the timer, scroll and consent triggers can land after a move into a class.
    if (surfaceOf(window.location.pathname) === 'edu') return;
    if (isPrivateScreen(window.location.pathname) || recordingStopped()) return;

    logRocketInitialized = true;
    void importOptional(() => import('logrocket')).then(({ default: LogRocket }) => {
        LogRocket.init('ioiov9/lexiclash', LOGROCKET_OPTIONS);
        // Link LogRocket session to Sentry for error replay correlation
        linkLogRocketSession();
        // Notify identify hook that LogRocket is ready
        window.dispatchEvent(new Event('logrocket-ready'));
    });
};

/**
 * EssentialProviders - Minimal provider stack for landing page
 * Loads ~50KB of essential JavaScript + AuthProvider
 * LogRocket (~100KB) is deferred to avoid blocking initial load
 *
 * AuthProvider (and @supabase/gotrue) is NOT a static import here. Landing
 * (`/` `/en`) mounts it on first pointer/key via DeferredAuthProvider so the
 * 224KB gotrue chunk stays out of the eager PSI bundle. Every other route
 * mounts it immediately. useAuth returns a loading default until then.
 */
export function EssentialProviders({ children, lang, initialTranslations }: EssentialProvidersProps) {
    const pathname = usePathname();
    // Classroom pages get none of the arcade's prompts, coins or easter eggs.
    const gameSurface = surfaceOf(pathname) === 'game';
    // Initialize session tracking for analytics
    useEffect(() => {
        initSessionTracking();
        // Native-only: enable Firebase Crashlytics so launch crashes are captured.
        // No-ops on web; errors are swallowed internally — never blocks launch.
        void initCrashlytics();
    }, []);

    // Defer LogRocket initialization for optimal performance.
    // Content routes: 3s or first interaction (scroll included — those pages
    // are not the PSI TBT surface). Heavy game routes: pointer/key only.
    // A 3s timer and scroll both fire inside a PSI mobile trace (TBT window
    // runs until TTI, often 10s+), and the SDK eval was a long task on
    // /singleplayer. No timeout fallback there.
    useEffect(() => {
        if (!gameSurface) return;
        if (isHeavyGamePath(pathname)) {
            // Engagement opens the gate; consent (which may arrive later) is
            // still required inside initLogRocket. Neither a timer nor scroll
            // may open it — both fire inside a PSI trace.
            let engaged = false;
            const tryInit = () => {
                if (engaged) initLogRocket();
            };
            const cancel = onFirstEngagement(() => {
                engaged = true;
                tryInit();
            });
            const handleConsent = () => tryInit();
            window.addEventListener('cookie-consent-change', handleConsent);
            return () => {
                cancel();
                window.removeEventListener('cookie-consent-change', handleConsent);
            };
        }

        const timeoutId = setTimeout(initLogRocket, 3000);

        const events = ['click', 'touchstart', 'keydown', 'scroll'] as const;
        const handleInteraction = () => {
            clearTimeout(timeoutId);
            runWhenScrollSettles(initLogRocket);
            events.forEach(event => {
                window.removeEventListener(event, handleInteraction);
            });
        };

        events.forEach(event => {
            window.addEventListener(event, handleInteraction, { once: true, passive: true });
        });

        // Also listen for consent changes — user may grant analytics after page load
        const handleConsent = () => initLogRocket();
        window.addEventListener('cookie-consent-change', handleConsent);

        return () => {
            clearTimeout(timeoutId);
            events.forEach(event => {
                window.removeEventListener(event, handleInteraction);
            });
            window.removeEventListener('cookie-consent-change', handleConsent);
        };
    }, [pathname, gameSurface]);

    // Memoize children so that when active providers (Music, SoundEffects, Haptics)
    // change state, the children tree reference stays stable and React.memo'd
    // components below don't re-render unnecessarily.
    const memoizedChildren = useMemo(() => children, [children]);

    return (
        <ErrorBoundary>
            <QueryProvider>
            <QueryErrorResetBoundary>
            {() => (
            <>
            {/* Stable tier: rarely changes */}
            <ThemeProvider>
                <LanguageProvider initialLanguage={lang} initialTranslations={initialTranslations}>
                    <RadixDirectionProvider>
                    <DeferredAuthProvider>
                        <LogRocketIdentify />
                        <PostHogProvider>
                        {/* Mounted globally so chrome (header auth buttons, landing
                            CTAs) can react to CrazyGames embed status on every
                            route — not only game pages. Detection is sticky and
                            cheap (≤500ms quick-bail off-platform). */}
                        <CrazyGamesProvider>
                        <CoinProvider>
                            <AccessibilityProvider>
                            <MotionConfigProvider>
                                {/* Active tier: changes during gameplay */}
                                {/* PlayerStyle owns the chosen genre style; applies the accent
                                    and is read by Music for the signature track. Above Music. */}
                                <PlayerStyleProvider>
                                <MusicProvider>
                                    <SoundEffectsProvider>
                                        <HapticsProvider>
                                            <AdMobProvider>
                                            <NavigationProvider>
                                                <GameAnnouncerProvider>{memoizedChildren}</GameAnnouncerProvider>
                                                {/* Mute FAB during gameplay. Was a static layout import
                                                    which put lucide + NavigationContext consumers on every
                                                    /singleplayer first-load chunk. Lives here so it only
                                                    parses with the rest of the after-paint provider stack. */}
                                                <InGameAudioButton />
                                                {/* Native-app only: kills the long-press text/image selection callout (looks broken in the webview) */}
                                                <NativeSelectionGuard />
                                                {/* Mounts the SharedFxApp Pixi singleton once so coin/level-up/firework FX actually render */}
                                                <SharedFxMount />
                                                {/* Cosy / Calm Mode: soothing ambient warm-light backdrop (gentle drift; still under reduced-motion) */}
                                                <CosyAmbientBackdrop />
                                                {/* Cosy / Calm Mode: dignified quiet acknowledgement that replaces confetti when celebrations are suppressed */}
                                                <QuietCelebrationLayer />
                                                {/* Global coin-earn VFX: sound + flying coins on every addCoins */}
                                                {gameSurface && <GlobalCoinEarnFx />}
                                                {/* Hidden Konami-code easter egg → fireworks + toast (cosmetic only) */}
                                                <EasterEggListener />
                                                <HolidayEggsLayer />
                                                <PartyChaosGate />
                                                {/* Hidden in-app achievements (easter eggs) → localized reveal card + confetti.
                                                    Gameplay only emits on the bus; this listener owns all UI. */}
                                                {gameSurface && <HiddenAchievementListener />}
                                                {/* Season modals are gated to home route + first interaction + suspense delay
                                                    so they never interrupt gameplay or pop instantly on landing. */}
                                                <HomeOnlySeasonGate>
                                                    <SeasonClaimContainer />
                                                    <SeasonAnnouncementModal />
                                                </HomeOnlySeasonGate>
                                                {/* Global guest signup prompt — fires on first win or 5+ games regardless of mode. MP routes have their own line (MpSignupLine). */}
                                                {gameSurface && <SignupPromptHost />}
                                                <Suspense fallback={null}><AuthLinkRecovery /></Suspense>
                                                {/* One-time "pick your music/theme style" popup for existing users.
                                                    Gated (shouldShowStylePopup): never double-prompts, defers to
                                                    profile-customization, skips fresh-onboarding visitors. */}
                                                <PlayerStyleOnboardingWrapper />
                                                {/* Once-per-install age prompt at the interstitial natural break
                                                    (undeclared tier blocks the format). Declared 13+ → adult tier
                                                    → personalized ads + interstitials from the next slot. */}
                                                {gameSurface && <AgeGatePromptWrapper />}
                                                {/* Cosmetic unlock toast — global so rank-up/streak unlocks surface a
                                                    tap-to-equip deep-link wherever the player is, not just on profile. */}
                                                {gameSurface && <UnlockNotifierMount />}
                                                {gameSurface && <IncomingPingToast />}
                                                <LevelUpWatcher />
                                                {gameSurface && <StreakDayWatcher />}
                                                {/* Native AdMob banner — single global mount, route-aware.
                                                    BannerCoordinatorMount hosts the single banner coordinator
                                                    (ops + load/fail/foreground signals) the two banner owners
                                                    declare intent into. */}
                                                <BannerCoordinatorMount />
                                                <AnchoredNativeBanner />
                                            </NavigationProvider>
                                            </AdMobProvider>
                                        </HapticsProvider>
                                        <Toaster
                                            position="top-center"
                                            containerStyle={{
                                                pointerEvents: 'none',
                                                zIndex: 9999,
                                                top: 20,
                                            }}
                                            toastOptions={{
                                                duration: 2000,
                                                style: globalToastStyle,
                                            }}
                                        />
                                    </SoundEffectsProvider>
                                </MusicProvider>
                                </PlayerStyleProvider>
                            </MotionConfigProvider>
                        </AccessibilityProvider>
                    </CoinProvider>
                    </CrazyGamesProvider>
                    </PostHogProvider>
                    </DeferredAuthProvider>
                    </RadixDirectionProvider>
                </LanguageProvider>
            </ThemeProvider>
            </>
            )}
            </QueryErrorResetBoundary>
            </QueryProvider>
        </ErrorBoundary>
    );
}
