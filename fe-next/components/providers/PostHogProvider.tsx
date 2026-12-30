'use client';

/**
 * PostHog Analytics Provider
 *
 * Initializes PostHog with consent gating via the existing cookie consent system.
 * - Starts opted-out by default (GDPR compliant)
 * - Opts in only when analytics consent is granted
 * - Dynamically responds to consent changes
 * - Tracks page views on route changes (manual, not autocapture)
 */

import { posthogApiHost } from '@/lib/analytics/posthogApiHost';
import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
// Lazy proxy — NO static `posthog-js` import. The lib is dynamic-import()ed on
// first init() below, so its ~374KB stays out of the shared-commons chunk that
// would otherwise ship on every route. See lib/analytics/lazyPosthog.ts.
import posthog from '@/lib/analytics/lazyPosthog';
import type { CapturedNetworkRequest, PostHog } from 'posthog-js';
import { onConsentChange, hasConsent } from '@/utils/cookieConsent';
import { armActivationCapture, stashPendingActivation, takePendingActivation } from '@/utils/activationGate';
import {
  setPostHogSuperProps,
  setPostHogSuperPropsOnce,
  installTabVisibilityTracker,
  detectPlatform,
} from '@/utils/posthogEngagement';
import { hideFirstAddress, posthogBeforeSend } from '@/utils/posthogBeforeSend';
import { hideSignInParams, hideUrlSecrets, SIGN_IN_ADDRESS } from '@/lib/analytics/hideUrlSecrets';
import { installAbandonOnPagehide } from '@/utils/abandonOnPagehide';
import { installInpAttributionTracker } from '@/utils/inpAttribution';
import { recordingStopped } from '@/lib/analytics/studentScreens';
import { surfaceOf } from '@/lib/navigation/eduSections';

// PostHog keeps the address it starts on. The sign-in itself gives up after 15 s.
const ADDRESS_WAIT_MS = 20_000;

let posthogInitialized = false;
let lastPageviewPath: string | null = null;

// PostHog's heatmap ingestion parses $current_url as an absolute URL, and a repeat of the same path is a remount, not a visit.
function pageviewUrl(path: string): string | null {
  if (path === lastPageviewPath) return null;
  lastPageviewPath = path;
  return hideUrlSecrets(window.location.origin + path);
}

/** Replay a first-game that happened before PostHog would keep the capture. */
function flushPendingActivation(): void {
  armActivationCapture();
  const pending = takePendingActivation();
  if (!pending) return;
  const emit = () => {
    void import('@/utils/growthTracking')
      .then(({ markFirstGameActivation }) => {
        markFirstGameActivation(pending);
      })
      .catch(() => {
        stashPendingActivation(pending);
      });
  };
  // loaded() runs inside posthog.init, before the proxy reports isLoaded.
  // A capture on this stack is queued and flushed into the opted-out default.
  if (typeof posthog.isLoaded === 'function' && !posthog.isLoaded()) {
    setTimeout(emit, 0);
    return;
  }
  emit();
}

/** @internal Reset init flag for testing only */
export function _resetPostHogInit() {
  posthogInitialized = false;
  lastPageviewPath = null;
}

function initPostHog() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || posthogInitialized) {
    if (!key) {
      // Loud, not silent: with no key the lazy proxy queues captures until they
      // are dropped at MAX_QUEUE, and the only trace used to be nothing at all
      // (that is how checkout_return_landed went dark — brain P0 38ac1a51).
       
      console.error(
        '[PostHogProvider] NEXT_PUBLIC_POSTHOG_KEY missing from the client bundle — ' +
          'posthog.init() skipped; queued captures will be dropped. ' +
          'Teacher Pro funnel events fall back to the server beacon.',
      );
      armActivationCapture({ force: true });
    }
    return;
  }

  posthogInitialized = true;

  posthog.init(key, {
    api_host: posthogApiHost(window.location.hostname, process.env.NEXT_PUBLIC_POSTHOG_HOST),
    ui_host: 'https://eu.posthog.com',
    // GDPR: opted-out visitors are captured cookielessly; only an accepted banner enables cookies.
    opt_out_capturing_by_default: true,
    cookieless_mode: 'on_reject',
    // Cookieless capture still records heatmaps; they wait for accepted analytics consent.
    enable_heatmaps: hasConsent('analytics'),
    capture_pageview: false, // We track manually on route change
    capture_pageleave: true,
    capture_exceptions: true, // Capture unhandled JS errors and promise rejections
    // surveys.js (~27KiB) was unused-js on every /singleplayer PSI run. We do
    // not run in-app PostHog surveys. `surveys: false` is the surveys *config
    // object* and is ignored as a disable — posthog-js 1.364 still fetched
    // eu-assets.i.posthog.com/static/surveys.js. `disable_surveys` is the
    // actual opt-out (see PostHogConfig).
    surveys: false,
    disable_surveys: true,
    // Enable Web-Vitals ATTRIBUTION so $web_vitals events carry the LCP element
    // (tag/id/class). Without it the nightly perf-watch sees an LCP number but no
    // element, so a homepage-LCP regression can't be targeted without guessing
    // (the 2026-06-03 /en LCP spike had an unknown LCP element for exactly this).
    capture_performance: { web_vitals: true, web_vitals_attribution: true },
    before_send: posthogBeforeSend,
    // The recorder runs every address it stores through this one, the page's own included.
    // PostHog knows neither class; without these a class screen's names are readable in its replays.
    disable_session_recording: recordingStopped(),
    session_recording: { maskTextSelector: '.rr-mask', blockSelector: '[data-gr-block]', maskCapturedNetworkRequestFn: (r: CapturedNetworkRequest) => (r.name ? { ...r, name: hideUrlSecrets(r.name) } : r) },
    persistence: 'localStorage+cookie',
    loaded: (ph: PostHog) => {
      hideFirstAddress(ph);
      // If the user has already granted analytics consent in a prior session,
      // opt in immediately so this session is tracked.
      if (hasConsent('analytics')) {
        ph.opt_in_capturing();
      } else if (ph.get_explicit_consent_status() === 'pending') {
        // on_reject only captures after an explicit reject, so an undecided visitor would emit nothing.
        ph.opt_out_capturing();
      }
      // Cookieless (explicit opt-out) or opted-in: captures stick from here.
      // Do this inside loaded(), not before — a flush any earlier hits the drop.
      flushPendingActivation();
      // PostHogPageView mounts before this idle-deferred init, so the landing page is captured here.
      const landing = pageviewUrl(window.location.pathname + window.location.search);
      if (landing) ph.capture('$pageview', { $current_url: landing });
    },
  });
}

/** Tracks page views on Next.js route changes */
function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Before the init gate: the lazy proxy queues it, so even the first event carries it.
    if (pathname) setPostHogSuperProps({ surface: surfaceOf(pathname) });
    if (!pathname || !posthogInitialized) return;

    const url = searchParams.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;

    const absolute = pageviewUrl(url);
    if (absolute) posthog.capture('$pageview', { $current_url: absolute });
  }, [pathname, searchParams]);

  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // ALL routes idle-defer posthog-js init. The SDK is ~173KB decoded; on
    // home/SEO routes its parse+eval ran inside the first-interaction window
    // right after hydration, which is exactly when field INP is recorded
    // (growth-radar rec 100142: /es p75 INP 328ms). Queued captures are not
    // lost: every capture before init buffers on the lazy proxy
    // (lib/analytics/lazyPosthog) and flushes when init lands — the same
    // trade heavy game paths already take. requestIdleCallback's 4s timeout
    // bounds the delay even on a busy main thread; a setTimeout fallback
    // covers engines without rIC (older Safari).
    let idleId: number | undefined;
    let bootTimer: ReturnType<typeof setTimeout> | undefined;
    const waitUntil = Date.now() + ADDRESS_WAIT_MS;
    const boot = () => {
      if (SIGN_IN_ADDRESS.test(window.location.href)) {
        if (Date.now() < waitUntil) { bootTimer = setTimeout(boot, 500); return; }
        // The prototype's own method: Next patches window.history and would re-run the page on a new query.
        History.prototype.replaceState.call(window.history, window.history.state, '', hideSignInParams(window.location.href));
      }
      initPostHog();
    };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(boot, { timeout: 4000 });
    } else {
      bootTimer = setTimeout(boot, 2000);
    }

    let platformRecheckId: ReturnType<typeof setTimeout> | null = null;

    // Register super properties attached to every event — lets you slice
    // any funnel / cohort by locale + RTL + platform in PostHog without joins.
    if (typeof document !== 'undefined') {
      const htmlLang = document.documentElement.lang || 'en';
      const isRtl = document.documentElement.dir === 'rtl';
      const platform = detectPlatform();
      setPostHogSuperProps({
        locale: htmlLang,
        is_rtl: isRtl,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        touch: 'ontouchstart' in window,
        platform,
      });
      setPostHogSuperPropsOnce({
        first_locale: htmlLang,
        first_touch: 'ontouchstart' in window,
        first_platform: platform,
      });

      // CG SDK detection is async — re-register `platform` after a short delay
      // so events fired pre-detection are properly tagged.
      platformRecheckId = setTimeout(() => {
        const updated = detectPlatform();
        if (updated !== platform) setPostHogSuperProps({ platform: updated });
      }, 2_000);
    }

    // Tab-visibility tracker — attention time is a core engagement metric.
    const uninstallVisibility = installTabVisibilityTracker();

    // Pagehide-driven game abandon — without this the "Game Abandoned" goal
    // sees zero conversions because players close the tab rather than tap quit.
    const uninstallAbandon = installAbandonOnPagehide();

    // INP attribution — names which interaction/screen is slow (MP classic has
    // the worst mobile INP). Captures `web_vitals_inp_attribution`.
    const uninstallInp = installInpAttributionTracker();

    // React to consent changes — opt out only if user explicitly declines
    const unsubscribe = onConsentChange((state) => {
      posthog.set_config({ enable_heatmaps: state.analytics });
      if (!state.analytics) {
        posthog.opt_out_capturing();
      } else if (posthog.has_opted_out_capturing()) {
        posthog.opt_in_capturing();
        flushPendingActivation();
      }
    });

    return () => {
      if (idleId != null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (bootTimer) clearTimeout(bootTimer);
      if (platformRecheckId) clearTimeout(platformRecheckId);
      uninstallVisibility();
      uninstallAbandon();
      uninstallInp();
      unsubscribe();
    };
  }, []);

  // No PHProvider/React-context wrapper: nothing consumes the posthog React
  // context (all flag hooks read the singleton via usePostHogFlag), so wrapping
  // would only force a static `posthog-js/react` import back into the bundle.
  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </>
  );
}
