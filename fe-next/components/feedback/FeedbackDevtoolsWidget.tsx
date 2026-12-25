'use client';

/**
 * feedback.devtools widget — shared feedback module (module 5).
 *
 * Hosted-latest bundle loaded from the feedback-devtools server: /widget.js
 * is a short-cache pointer that 302s to the current immutable
 * /widget/v<version>.js build, so widget fixes reach every user without a
 * re-vendor here. (The old vendored public/widget.js existed because the
 * server used to serve the bundle `immutable, max-age=1yr`, freezing it in
 * returning users' browsers — the versioned serving shipped in
 * feedback-devtools #51 removes that failure mode at the source.)
 *
 * INTENT GATE (PSI piece 3): do NOT emit a <script> on first paint.
 * next/script strategy="lazyOnload" still put widget.js (250 KiB / ~3.6s
 * scripting) on the landing Lighthouse graph because LH waits for network
 * idle and evaluates lazy tags. Inject only after the first user gesture
 * (pointer/key/touch). Do NOT listen for `scroll` — Lighthouse scrolls the
 * page while hunting LCP, which would pull widget.js back onto the PSI
 * graph. Real users tap Play immediately; Lighthouse does not, so the 3.6s
 * leaves the first-paint budget. Phones wait longer: see runWhenPhoneIsQuiet.
 *
 * The data-token is the LexiClash project's PUBLIC ingest SDK token (scope:
 * ingest only, rate-limited upstream) — safe to ship client-side by design,
 * same exposure model as every feedback-devtools customer embed.
 *
 * This is the app's SINGLE feedback entry point (the old in-app FeedbackFab
 * was removed). The launcher is themed to LexiClash neo-brutalism: neo-yellow
 * fill, dark neo-black text (contrast), thick border + hard offset shadow,
 * Fredoka font. On mobile (<=600px) the widget collapses to a small icon-only
 * chip — no label text. The 600px breakpoint (not 480px) reliably catches
 * portrait phones: many 1080px-wide Android devices render at DPR 2 -> 540 CSS
 * px, which slipped past a 480px query and kept the oversized labelled pill.
 *
 * SECURITY: All attribute values are static string literals — no user input.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { runWhenScrollSettles } from '@/lib/perf/runWhenScrollSettles';
import { isFeedbackWidgetHiddenPath } from '@/lib/feedback/feedbackWidgetRoutes';
import {
    FEEDBACK_WIDGET_SRC,
    FEEDBACK_WIDGET_TOKEN,
    feedbackAppVersion,
} from '@/lib/feedback/feedbackIngest';

export { FEEDBACK_WIDGET_SRC, FEEDBACK_WIDGET_TOKEN };
export const FEEDBACK_WIDGET_SCRIPT_ID = 'fdw-widget';
export const FEEDBACK_WIDGET_INTENT_EVENTS = [
    'pointerdown',
    'keydown',
    'touchstart',
] as const;

// LexiClash brand tokens (see app/globals.css: --neo-yellow, --neo-black).
// --neo-black is rgb(58 50 42) in the dark theme.
const NEO_YELLOW = '#ffcb3d';
const NEO_BLACK = '#3a322a';

const LEXICLASH_THEME = JSON.stringify({
    accent: NEO_YELLOW,
    accentFg: NEO_BLACK,
    launcherBorder: `3px solid ${NEO_BLACK}`,
    launcherShadow: `2px 2px 0 ${NEO_BLACK}`,
    launcherShadowHover: `3px 3px 0 ${NEO_BLACK}`,
    font: 'Fredoka, Rubik, sans-serif',
});

/**
 * Expected network failures (widget >= 2.0.7 `data-ignore-network`, t_5fbf2fd9):
 * heartbeat status-0 aborts on tab hide/navigation, and the admin insights
 * probe that 401s for every non-admin.
 */
export const FEEDBACK_WIDGET_IGNORE_NETWORK = JSON.stringify([
    { url: '/api/presence/heartbeat', status: 0 },
    { url: '/api/dictionary/check', status: 0 },
    { url: '/api/admin/insights', status: 401 },
]);

/**
 * Host-expected console noise (widget >= 2.0.10 `data-ignore-console`, opt-in).
 * Google Identity Services logs FedCM/GSI_LOGGER on every page that loads the
 * GIS script. Substring filters only — a broad pattern would drop real errors.
 */
export const FEEDBACK_WIDGET_IGNORE_CONSOLE = JSON.stringify(['GSI_LOGGER', 'FedCM']);

/** Hard backstop. Apex, previews, and localhost fail closed. */
const FDT_PROD_HOST = 'www.lexiclash.live';

/**
 * Fail closed before any listener, script, or FDT call. Both must hold:
 * the public production host, and NEXT_PUBLIC_FDT_ENABLED==='true' (set
 * only in the Railway prod env — absent/other values do nothing, including
 * on the production host). Read the flag inside the call so a test can
 * stub it; Next inlines NEXT_PUBLIC_* at build time in the client bundle.
 */
function isFeedbackWidgetEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    const hostOk = window.location.hostname === FDT_PROD_HOST;
    const flagOk = process.env.NEXT_PUBLIC_FDT_ENABLED === 'true';
    if (hostOk && flagOk) return true;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
        console.debug('[fdt] widget not injected (localhost is never production)');
    }
    return false;
}

/**
 * The hosted widget resolves its UI language once, at init, and never
 * re-labels itself. Only the parts of its API we call are typed here.
 */
interface FeedbackWidgetApi {
    readonly active: boolean;
    init(options?: { locale?: string }): boolean;
    destroy(): void;
}

function injectFeedbackWidget(locale?: string): void {
    if (!isFeedbackWidgetEnabled()) return;
    if (document.getElementById(FEEDBACK_WIDGET_SCRIPT_ID)) return;
    const s = document.createElement('script');
    s.id = FEEDBACK_WIDGET_SCRIPT_ID;
    s.async = true;
    s.src = FEEDBACK_WIDGET_SRC;
    s.setAttribute('data-token', FEEDBACK_WIDGET_TOKEN);
    s.setAttribute('data-side', 'left');
    // Phones and tablets have no free corner: a floating launcher always covers content or a tab. Report a bug lives in the menu.
    if (window.matchMedia?.(NO_FREE_CORNER_QUERY).matches) s.setAttribute('data-hide-on-routes', '/');
    s.setAttribute('data-theme', LEXICLASH_THEME);
    s.setAttribute('data-dir', 'auto');
    if (locale) s.setAttribute('data-locale', locale);
    s.setAttribute('data-app-version', feedbackAppVersion());
    s.setAttribute('data-ignore-network', FEEDBACK_WIDGET_IGNORE_NETWORK);
    s.setAttribute('data-ignore-console', FEEDBACK_WIDGET_IGNORE_CONSOLE);
    document.body.appendChild(s);
}

const PHONE_QUERY = '(max-width: 639px)';
const NO_FREE_CORNER_QUERY = '(max-width: 1023px)';
export const PHONE_LOAD_AFTER_MS = 15_000;
export const PHONE_QUIET_MS = 5_000;

/**
 * On a phone the widget's init is a ~350ms main-thread task, so loading it on the first
 * tap made the following taps wait. Load it well after mount, once the visitor has
 * stopped touching the screen. Reporting a bug from the menu does not need it.
 */
function runWhenPhoneIsQuiet(fn: () => void): () => void {
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idle: number | undefined;
    const stop = () => {
        clearTimeout(timer);
        if (idle !== undefined) window.cancelIdleCallback?.(idle);
        for (const ev of FEEDBACK_WIDGET_INTENT_EVENTS) window.removeEventListener(ev, wait);
    };
    const run = () => {
        stop();
        fn();
    };
    function wait() {
        clearTimeout(timer);
        if (idle !== undefined) window.cancelIdleCallback?.(idle);
        timer = setTimeout(() => {
            if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(run);
            else run();
        }, Math.max(PHONE_QUIET_MS, PHONE_LOAD_AFTER_MS - (Date.now() - start)));
    }
    for (const ev of FEEDBACK_WIDGET_INTENT_EVENTS) window.addEventListener(ev, wait, { passive: true });
    wait();
    return stop;
}

/**
 * Follow the app language after the widget is already mounted: record the new
 * locale on the embed tag and rebuild the widget so the launcher label, modal
 * strings and text direction switch with it (no page reload).
 */
function syncWidgetLocale(locale: string): void {
    const tag = document.getElementById(FEEDBACK_WIDGET_SCRIPT_ID);
    if (!tag || tag.getAttribute('data-locale') === locale) return;
    tag.setAttribute('data-locale', locale);
    const api = (window as unknown as { feedbackDevTools?: FeedbackWidgetApi }).feedbackDevTools;
    if (!api?.active) return;
    api.destroy();
    api.init({ locale });
}

/**
 * Student play pages and the projected class board run without the launcher
 * (see feedbackWidgetRoutes). The widget survives client navigation, so leaving
 * a teacher page for one of those destroys it, and coming back re-inits it.
 */
function syncWidgetVisibility(hidden: boolean, locale?: string): void {
    const api = (window as unknown as { feedbackDevTools?: FeedbackWidgetApi }).feedbackDevTools;
    if (!api || !document.getElementById(FEEDBACK_WIDGET_SCRIPT_ID)) return;
    if (hidden && api.active) api.destroy();
    else if (!hidden && !api.active) api.init(locale ? { locale } : undefined);
}

export default function FeedbackDevtoolsWidget({ lang }: { lang?: string } = {}): ReactNode {
    const langRef = useRef(lang);
    langRef.current = lang;
    const hidden = isFeedbackWidgetHiddenPath(usePathname());
    const hiddenRef = useRef(hidden);
    hiddenRef.current = hidden;
    // The first gesture happened on a hidden page: inject on the first visible one.
    const intentSeenRef = useRef(false);

    useEffect(() => {
        if (!isFeedbackWidgetEnabled()) return;
        if (!hidden && intentSeenRef.current && !document.getElementById(FEEDBACK_WIDGET_SCRIPT_ID)) {
            injectFeedbackWidget(langRef.current);
            return;
        }
        syncWidgetVisibility(hidden, langRef.current);
    }, [hidden]);

    useEffect(() => {
        if (lang) syncWidgetLocale(lang);
    }, [lang]);

    useEffect(() => {
        if (!isFeedbackWidgetEnabled()) return;
        const load = () => {
            intentSeenRef.current = true;
            if (!hiddenRef.current) injectFeedbackWidget(langRef.current);
        };
        if (window.matchMedia?.(PHONE_QUERY).matches) return runWhenPhoneIsQuiet(load);
        let cancelPending: (() => void) | undefined;
        const onIntent = () => {
            for (const ev of FEEDBACK_WIDGET_INTENT_EVENTS) {
                window.removeEventListener(ev, onIntent);
            }
            cancelPending = runWhenScrollSettles(load);
        };
        for (const ev of FEEDBACK_WIDGET_INTENT_EVENTS) {
            window.addEventListener(ev, onIntent, { once: true, passive: true });
        }
        return () => {
            cancelPending?.();
            for (const ev of FEEDBACK_WIDGET_INTENT_EVENTS) {
                window.removeEventListener(ev, onIntent);
            }
        };
    }, []);
    return null;
}
