import { markGameInactive } from '@/utils/abandonOnPagehide';
import { pageContext, specificGameEventName } from '@/utils/eventContext';
import logger from '@/utils/logger';
import posthog from '@/lib/analytics/lazyPosthog';
import { mirrorGrowthEvent } from '@/utils/growthRadarMirror';
import { trackEvent as trackGA4Event } from '@/components/GoogleAnalytics';
import { hideUrlSecretsDeep } from '@/lib/analytics/hideUrlSecrets';
import { shouldDeferLandingGotrue } from '@/lib/auth/landingGotrueDefer';
import { isAuthProviderMounted } from '@/lib/auth/authProviderMounted';
import { getAnalyticsSessionToken } from '@/utils/analyticsAuthToken';
import { getStoredUtmData } from '../utmCapture';
import { getGuestName, getGuestSessionId } from '../guestManager';
import { getPlatform } from '@/utils/platform';
import { getJsonFromLocalStorage, saveJsonToLocalStorage } from '@/utils/storageHelpers';
import type { GrowthEvent, GrowthEventData } from './events';

// Session tracking
let sessionId: string | null = null;
const eventQueue: Array<{ event: GrowthEvent; data: GrowthEventData }> = [];
const MAX_QUEUE_SIZE = 50;

// Funnel-critical events also emitted under their canonical (unprefixed)
// name so PostHog dashboards resolve without a `growth:` rewrite.
//
// t_c7d4f54a: do NOT dual-emit `game_started`. PostHog 14d showed near-1:1
// `game_started` (2,293) vs `growth:game_started` (2,254) — double-counting
// in taxonomy / GrowthRadar. Keep the existing `growth:game_started` emit
// only (no new event names). Nightly coverage already treats the growth:
// prefix as healthy for this event.
const CANONICAL_DUAL_EMIT: ReadonlySet<GrowthEvent> = new Set<GrowthEvent>([
  'game_completed',
  'game_abandoned',
  'level_up',
  'first_game_played',
  'first_game_won',
  'first_word_found',
  'session_start',
  'signup_completed',
  'first_win_signup_completed',
  // collect-revenue.sh queries unprefixed 'rewarded_ad_watched' — must dual-emit
  'rewarded_ad_watched',
  // D1-retention lever: FTUE → auto-start practice game. Queried unprefixed
  // against the t_cce75cc7 return-visit funnel.
  'onboarding_quick_play',
  // D1-retention lever: first-session results → live Daily Word Hunt.
  'first_session_daily_shown',
  'first_session_daily_clicked',
]);

/**
 * Generate or retrieve session ID
 */
export const getSessionId = (): string => {
  if (sessionId) return sessionId;

  if (typeof window === 'undefined') return 'server';

  // Try to get from sessionStorage
  sessionId = sessionStorage.getItem('lexiclash_session_id');

  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem('lexiclash_session_id', sessionId);
    // Fires once per browser-tab session, on first-ever generation (never on
    // an existing sessionStorage id) — the 'session_start' GrowthEvent had 0
    // call sites anywhere in the codebase (2026-08-01 coverage audit).
    trackGrowthEvent('session_start', {});
  }

  return sessionId;
};

/**
 * Get referral source from URL
 */
export const getReferralSource = (): string | null => {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  return params.get('ref') || params.get('utm_source') || null;
};

const SIGNUP_IMPRESSION_SEQ_KEY = 'lexiclash_signup_impression_seq';
let memoryImpressionSeq = 0;

/** 1-based count of signup prompts shown in this browser session. */
export const nextSignupImpressionSeq = (): number => {
  if (typeof window === 'undefined') return ++memoryImpressionSeq;
  try {
    const n = (parseInt(sessionStorage.getItem(SIGNUP_IMPRESSION_SEQ_KEY) || '0', 10) || 0) + 1;
    sessionStorage.setItem(SIGNUP_IMPRESSION_SEQ_KEY, String(n));
    return n;
  } catch {
    return ++memoryImpressionSeq;
  }
};

/**
 * Track a growth event
 */
export const trackGrowthEvent = (
  event: GrowthEvent,
  data: GrowthEventData = {},
  opts?: { mirror?: boolean; posthogGrowth?: boolean },
): void => {
  // Seeing a results screen ends the round, whoever reported it. `trackGameEnd`
  // used to be the only thing clearing the active-game flag, but it is driven by
  // `useGameEndTelemetry`, which keys off `tournament.finalScores` /
  // `waitingForResults` — a different source from the one the results screen
  // itself renders on. When results appeared and that gate did not flip, the
  // flag stayed set and the in-game view's unmount logged a FINISHED round as
  // `game_abandoned`: 1,218 in 30d, spiking at the exact round length, none with
  // a `game_completed` beside them, yet 96.8% had reached a results screen.
  // Clearing here covers every mode through one chokepoint instead of relying on
  // the five results components to stay in step (Class 3 in
  // `.claude/rules/60-recurring-pitfalls.md`). A genuine mid-round exit emits no
  // results event, so real abandons are untouched.
  if (event === 'results_viewed' || event === 'mp_results_viewed') {
    markGameInactive();
  }

  // t_147a0f0c: per-session impression ordinal so #1319 can be graded per user
  // (one player produced 147 prompt_shown in 9h on 10-16).
  if (event === 'signup_prompt_shown' && data.impression_seq == null) {
    data = { ...data, impression_seq: nextSignupImpressionSeq() };
  }

  const enrichedData: GrowthEventData = {
    ...pageContext(),
    ...data,
    timestamp: Date.now(),
    sessionId: getSessionId(),
    referralSource: data.referralSource || getReferralSource() || undefined,
  };

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[GROWTH] ${event}`, enrichedData);
  }

  // Add to queue for batch processing
  eventQueue.push({ event, data: enrichedData });

  // Trim queue if too large
  if (eventQueue.length > MAX_QUEUE_SIZE) {
    eventQueue.shift();
  }

  // Send to LogRocket if available
  if (typeof window !== 'undefined' && (window as unknown as { LogRocket?: { track: (event: string, data: object) => void } }).LogRocket) {
    try {
      (window as unknown as { LogRocket: { track: (event: string, data: object) => void } }).LogRocket.track(`growth:${event}`, enrichedData);
    } catch {
      // Silently fail if LogRocket not properly initialized
    }
  }

  // Send to PostHog (no-ops when opted out or not initialized).
  // `posthogGrowth: false` keeps the `growth:` copy out of PostHog: Growth
  // Radar's PostHog ingest accepts every growth:* event, so a client-side
  // growth:signup_completed would be imported as a SECOND row on top of the
  // server-canonical one (t_b6131f7d — GR counted 88 signups vs 49 accounts).
  // The bare canonical dual-emit below still fires, so PostHog funnels that
  // query the unprefixed name are unaffected.
  try {
    if (opts?.posthogGrowth !== false) {
      posthog.capture(`growth:${event}`, enrichedData);
    }
    // Dual-emit canonical name for funnel/retention dashboards that query
    // unprefixed events. Whitelisted to avoid doubling event volume.
    if (CANONICAL_DUAL_EMIT.has(event)) {
      posthog.capture(event, enrichedData);
    }
  } catch {
    // Silently fail if PostHog not initialized
  }

  const specific = specificGameEventName(event, enrichedData);
  if (specific) {
    try {
      posthog.capture(`growth:${specific}`, enrichedData);
    } catch {
      // Silently fail if PostHog not initialized
    }
    mirrorGrowthEvent(specific, enrichedData);
  }

  // Mirror the funnel spine to Growth Radar (window.gr). PostHog is
  // consent-gated, so without this twin ~97% of human visitors never reach
  // Growth Radar's product funnel (t_eb26d5c5: coverage sat at 3%).
  // Best-effort: allowlist-only, PII-stripped, queued until gr.js loads,
  // never throws, never blocks the game path.
  // `mirror: false` is the undeduped signup funnel step — and since
  // t_b6131f7d, signup_completed is NEVER mirrored from the client at all:
  // the GR copy is server-canonical (once per account, /api/auth/attribution).
  if (opts?.mirror !== false) mirrorGrowthEvent(event, enrichedData);

  // Send to GA4 for unified analytics
  // Convert GrowthEventData to Record<string, string | number | boolean>
  const ga4Data: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(enrichedData)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      ga4Data[key] = value;
    }
  }
  trackGA4Event(`growth_${event}`, ga4Data);

  // Persist to Supabase via analytics API (fire and forget)
  persistToSupabase(event, enrichedData);

  // Store key events in localStorage for analysis
  storeEventLocally(event, enrichedData);
};

/**
 * Authenticated identity for analytics, set from AuthContext when a user +
 * profile resolve, cleared on logout. analytics_events events are otherwise
 * fully anonymous (session-keyed only) — without this, even logged-in players
 * are recorded with no player_id and render as "Guest" in the admin game log.
 */
let analyticsIdentity: { userId: string; username: string | null } | null = null;

export const setAnalyticsIdentity = (
  userId: string | null,
  username?: string | null,
): void => {
  analyticsIdentity = userId ? { userId, username: username ?? null } : null;
};

export const getAnalyticsIdentity = (): { userId: string; username: string | null } | null =>
  analyticsIdentity;

/**
 * Best-effort bearer header for analytics writes.
 *
 * The server (backend/routes/analytics.ts) derives the player identity ONLY from
 * a verified token — it ignores any client-sent player_id and strips client
 * userId/username (those are spoofable). So without this header an authed player
 * is recorded anonymously and renders as "Guest" in the admin game log. Reads the
 * locally-cached session (no network round-trip); guests get no header.
 */
/**
 * Current UI locale for analytics, read outside React. game_started call sites
 * passed `{ language }` but game_completed sites did not, so the terminal event
 * the admin game log displays had no language and every game rendered as English.
 * Stamping this centrally guarantees EVERY event carries the locale.
 */
export const getCurrentLanguage = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('boggle_language');
    if (stored) return stored;
  } catch {
    /* localStorage unavailable (private mode / SSR) — fall through */
  }
  if (typeof document !== 'undefined' && document.documentElement.lang) {
    return document.documentElement.lang;
  }
  return null;
};

export const getAnalyticsAuthHeaders = async (): Promise<Record<string, string>> => {
  try {
    // Landing PSI: do not import @supabase/gotrue until AuthProvider's chunk
    // has evaluated (first pointer/key). Guests have no token anyway.
    if (
      typeof window !== 'undefined' &&
      shouldDeferLandingGotrue(window.location.pathname, isAuthProviderMounted())
    ) {
      return {};
    }
    const token = await getAnalyticsSessionToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
};

/**
 * Persist event to Supabase analytics_events table via API
 * Fire-and-forget — never blocks the UI
 */
const persistToSupabase = (event: GrowthEvent, data: GrowthEventData): void => {
  if (typeof window === 'undefined') return;

  // Throttle: skip high-frequency events that would overwhelm the DB
  const skipPersist: GrowthEvent[] = ['page_view']; // page_view already tracked via trackPageView
  if (skipPersist.includes(event)) return;

  const utmData = getStoredUtmData();
  const guestSessionId = getGuestSessionId();

  // Build metadata from event data (exclude fields stored as top-level columns)
  const { sessionId: _sid, referralSource: _ref, timestamp: _ts, ...metadata } = data;

  // Enrich metadata with platform, guest_name + authed identity (forward-only).
  // username/userId let the admin log show real names for logged-in players
  // (analytics_events is otherwise anonymous → everyone rendered as "Guest").
  const identity = analyticsIdentity;
  const enrichedMetadata = {
    ...metadata,
    platform: getPlatform(),
    guest_name: getGuestName(),
    // Prefer a language a caller passed explicitly; else the current UI locale.
    language: (typeof metadata.language === 'string' && metadata.language) || getCurrentLanguage(),
    username: identity?.username ?? (typeof metadata.username === 'string' ? metadata.username : null),
    userId: identity?.userId ?? (typeof metadata.userId === 'string' ? metadata.userId : null),
  };

  // Attach the verified bearer token (when signed in) so the server can resolve
  // the real player identity; the body player_id is a hint the server re-verifies.
  void (async () => {
    try {
      const authHeaders = await getAnalyticsAuthHeaders();
      const p = fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify(hideUrlSecretsDeep({
          event_type: event,
          session_id: guestSessionId || data.sessionId || null,
          player_id: identity?.userId ?? null,
          utm_source: utmData?.utm_source || utmData?.ref || null,
          utm_medium: utmData?.utm_medium || null,
          utm_campaign: utmData?.utm_campaign || null,
          referrer: utmData?.referrer || null,
          metadata: enrichedMetadata,
        })),
      });
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Silently fail — analytics should never break the game
    }
  })();
};

/**
 * Store important events locally for offline analysis
 */
const storeEventLocally = (event: GrowthEvent, data: GrowthEventData): void => {
  if (typeof window === 'undefined') return;

  // Only store key funnel events
  const keyEvents: GrowthEvent[] = [
    'first_game_played',
    'first_game_won',
    'share_whatsapp_clicked',
    'share_link_copied',
    'signup_completed',
    'streak_milestone',
  ];

  if (!keyEvents.includes(event)) return;

  const storageKey = 'lexiclash_growth_events';
  const existing = getJsonFromLocalStorage<Array<{ event: GrowthEvent; data: GrowthEventData; timestamp: number }>>(storageKey, []);
  existing.push({ event, data, timestamp: Date.now() });

  // Keep only last 100 events
  const trimmed = existing.slice(-100);
  saveJsonToLocalStorage(storageKey, trimmed);
};
