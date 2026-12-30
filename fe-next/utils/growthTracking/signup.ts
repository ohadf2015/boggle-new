import {
  canonicalSignupSurface,
  clearShownSurface,
  consumeSignupSurface,
  latchSignupSurface,
  peekSignupSurface,
  rememberShownSurface,
} from '@/lib/auth/signupSurface';
import { grDistinctId } from '@/utils/growthRadarMirror';
import { trackGrowthEvent } from './core';

/**
 * Track signup funnel.
 *
 * `prompt_shown` is fired by useSignupPrompt when the modal opens. It also
 * stickies the variant in sessionStorage so that a later auth-success can
 * resolve the funnel to `completed`. `dismissed` fires when the modal is
 * closed without auth — separates "didn't see" from "saw but bounced".
 */
const SIGNUP_FUNNEL_PENDING_KEY = 'lexiclash_signup_funnel_pending';

function latchSignupFunnelPending(variant: string | null): void {
  if (typeof window === 'undefined') return;
  if (variant) {
    sessionStorage.setItem(SIGNUP_FUNNEL_PENDING_KEY, variant);
    // localStorage backup: OAuth redirect (Discord / Edge GSI fallback) can
    // land in a tab where sessionStorage was partitioned or cleared; the
    // host-filtered prompt→completed join then looks disjoint (t_c75cbe59).
    try {
      localStorage.setItem(SIGNUP_FUNNEL_PENDING_KEY, variant);
    } catch {
      // private mode / quota — sessionStorage alone is best-effort
    }
  } else {
    sessionStorage.removeItem(SIGNUP_FUNNEL_PENDING_KEY);
    try {
      localStorage.removeItem(SIGNUP_FUNNEL_PENDING_KEY);
    } catch {
      // ignore
    }
  }
}

function readSignupFunnelPending(): string | null {
  if (typeof window === 'undefined') return null;
  const fromSession = sessionStorage.getItem(SIGNUP_FUNNEL_PENDING_KEY);
  if (fromSession) return fromSession;
  try {
    return localStorage.getItem(SIGNUP_FUNNEL_PENDING_KEY);
  } catch {
    return null;
  }
}

/** One id per surface. Omitted props fall back to the post-game sheet, not a click-only alias. */
function signupSurfaceFromProps(
  props: Record<string, unknown> | undefined,
  _isFirstWin: boolean,
): string {
  const explicit = props?.surface ?? props?.trigger;
  const canonical = canonicalSignupSurface(typeof explicit === 'string' ? explicit : null);
  return canonical ?? 'soft-sheet';
}

/**
 * Track signup funnel.
 *
 * t_c75cbe59: ALWAYS emit the canonical pair `signup_prompt_shown` /
 * `signup_completed` / `signup_dismissed` that UR host-filters on. First-win
 * used to emit only `first_win_signup_*`, so ordered
 * signup_prompt_shown→signup_completed was structurally 0% while raw
 * completions (from maybeTrackSignupCompleted) looked fine — populations
 * disjoint. Soft-sheet/#1051 did not reconnect those event names.
 *
 * When `isFirstWin`, also emit the legacy `first_win_signup_*` companions
 * (existing events — not a new taxonomy) so older dashboards keep working.
 */
export const trackSignupFunnel = (
  step: 'prompt_shown' | 'completed' | 'dismissed',
  isFirstWin: boolean,
  /** Extra properties merged into the emitted event (trigger, surface, …). */
  props?: Record<string, unknown>
): void => {
  const variant = isFirstWin ? 'first_win' : 'multi_game';
  const merged: Record<string, unknown> = {
    ...props,
    is_first_win: isFirstWin,
    funnel_variant: variant,
  };
  if (step === 'prompt_shown') {
    latchSignupFunnelPending(variant);
  } else {
    latchSignupFunnelPending(null);
  }
  if (step === 'prompt_shown') {
    // t_39705c3f: one id per surface. Click aliases (multi_games_sheet,
    // first_win_sheet) collapse onto the id shown already fires.
    merged.surface = signupSurfaceFromProps(props, isFirstWin);
    if (merged.source == null) merged.source = merged.surface;
    else merged.source = canonicalSignupSurface(String(merged.source)) ?? merged.source;
    rememberShownSurface(String(merged.surface));
    trackGrowthEvent('signup_prompt_shown', merged);
    if (isFirstWin) trackGrowthEvent('first_win_signup_shown', merged);
  } else if (step === 'completed') {
    // AuthProvider also calls maybeTrackSignupCompleted on the same transition.
    // That emitter is recency-gated and per-user deduped. This one is not, so
    // mirroring both counted one signup twice. PostHog still gets this step
    // under the bare canonical name — but NOT as growth:signup_completed:
    // Growth Radar imports every growth:* event from PostHog, and the
    // server-canonical growth:signup_completed (emitted once per account by
    // /api/auth/attribution, t_b6131f7d) is the only copy that may exist.
    trackGrowthEvent('signup_completed', merged, { mirror: false, posthogGrowth: false });
    if (isFirstWin) trackGrowthEvent('first_win_signup_completed', merged, { mirror: false });
  } else {
    // t_147a0f0c: dismissals carry the surface/source that served the prompt so
    // dismiss rate can be split per surface like shown/clicked.
    const surface = signupSurfaceFromProps(props, isFirstWin);
    merged.surface = surface;
    clearShownSurface();
    // `source` is the attribution key shared with prompt_shown/clicked/failed/
    // completed; prefer an explicit one, then the tap latch, then the surface.
    if (merged.source == null) merged.source = peekSignupSource() ?? surface;
    else merged.source = canonicalSignupSurface(String(merged.source)) ?? merged.source;
    trackGrowthEvent('signup_dismissed', merged);
    if (isFirstWin) trackGrowthEvent('first_win_signup_dismissed', merged);
  }
};

/**
 * Signup-source latch: set when a player taps a sign-in button on a prompt
 * surface that owns attribution (e.g. `results_inline`), read once by
 * AuthContext so `signup_completed` carries `source: 'results_inline'`.
 */
export const SIGNUP_SOURCE_PENDING_KEY = 'lexiclash_signup_source_pending';

export const latchSignupSource = (source: string): void => {
  latchSignupSurface(source);
};

/** Read the latched signup source without clearing it (dismiss/failure tagging). */
export const peekSignupSource = (): string | null => peekSignupSurface();

export const consumeSignupSource = (): string | null => consumeSignupSurface();


/**
 * Track an OAuth-CTA tap on any signup prompt surface (sheet / dialog / toast).
 * t_da22db9a: the prompt funnel was blind between `prompt_shown` and
 * `signup_completed` — we could not distinguish "never clicked" from
 * "clicked but OAuth failed". `source` identifies the surface that served
 * the tap (e.g. 'first_win_sheet', 'mp_sheet').
 */


export const trackSignupPromptClicked = (source: string): void => {
  // t_39705c3f: surface and source are the same canonical id shown already fired.
  const id = canonicalSignupSurface(source) ?? source;
  latchSignupSurface(id);
  trackGrowthEvent('signup_prompt_clicked', { source: id, surface: id });
};

/**
 * t_147a0f0c: a tap that never becomes `signup_completed` was invisible
 * (7 clicks / 0 signups on 10-16, flow after the tap unobserved). Emitted from
 * the GSI credential exchange error, a GSI callback without a credential
 * (cancel), and the Edge redirect-OAuth error. `source` defaults to the tap latch.
 */
export const trackSignupFailed = (
  reason: string,
  props: { source?: string | null; provider?: string; message?: string } = {},
): void => {
  const source = canonicalSignupSurface(props.source ?? peekSignupSource()) ?? props.source ?? peekSignupSource() ?? 'unknown';
  trackGrowthEvent('signup_failed', {
    source,
    reason,
    provider: props.provider ?? 'google',
    ...(props.message ? { message: String(props.message).slice(0, 200) } : {}),
  });
};

/**
 * Resolve a pending signup-prompt funnel to `completed` after the user
 * authenticates. Called from AuthContext on guest → authed transition.
 * No-op if no prompt was shown (covers users who signed up via header
 * button, not via the post-game prompt).
 */
export const consumePendingSignupCompletion = (): void => {
  if (typeof window === 'undefined') return;
  const pending = readSignupFunnelPending();
  if (!pending) return;
  latchSignupFunnelPending(null);
  trackSignupFunnel('completed', pending === 'first_win');
};

/**
 * Unconditional signup-completion emit for the PostHog "Signup Completed"
 * goal. The existing `trackSignupFunnel('completed')` only fires when the
 * post-game prompt was shown first, so users signing up via header / menu /
 * onboarding never produced a completion event (PostHog 30d 2026-05-05:
 * 22 prompt_shown × 6 users → 0 completed; meanwhile 15 unique authed users
 * the same window). Fire this on every guest → authed transition with a
 * `source` prop so the funnel can attribute by signup origin.
 *
 * t_b6131f7d: the Growth Radar copy of signup_completed is SERVER-canonical —
 * /api/auth/attribution emits growth:signup_completed exactly once per account
 * (first writer of profiles.signup_surface wins), and persistProfileAttribution
 * sends the visitor's own copy through window.gr. This emitter must feed neither
 * GR pipe: no window.gr mirror (mirror:false — the per-device localStorage
 * dedupe double-counts one account across two browsers) and no growth: copy in
 * PostHog (posthogGrowth:false — GR's PostHog ingest imports every growth:*
 * event). PostHog keeps the bare canonical `signup_completed` via the
 * dual-emit whitelist, so PostHog dashboards are unchanged. The event still
 * carries gr_distinct_id when the browser has a consented tracker id, so
 * Growth Radar imports it onto the same visitor as the server event instead
 * of counting one signup as two people.
 */
export const trackSignupCompleted = (source: string = 'unknown'): void => {
  const surface = canonicalSignupSurface(source) ?? source;
  const trackerId = grDistinctId();
  trackGrowthEvent(
    'signup_completed',
    { source: surface, surface, ...(trackerId ? { gr_distinct_id: trackerId } : {}) },
    { mirror: false, posthogGrowth: false },
  );
};

/** localStorage key holding the JSON array of userIds already counted as a
 *  completed signup on this device (dedup set). */
export const SIGNUP_COUNTED_KEY = 'lexiclash_signup_counted';
/** False when storage is blocked: nothing then stops a reload from counting the signup again. */
export const isSignupCounted = (userId: string): boolean => {
  try {
    const counted: unknown = JSON.parse(localStorage.getItem(SIGNUP_COUNTED_KEY) ?? '[]');
    return Array.isArray(counted) && counted.includes(userId);
  } catch {
    return false;
  }
};
/** An account older than this when first seen authed is a returning user, not
 *  a fresh signup. Generous (1h) so OAuth + email-confirm + magic-link flows
 *  all comfortably fit, while days-old accounts are excluded. */
export const SIGNUP_RECENT_WINDOW_MS = 60 * 60 * 1000;
const SIGNUP_FUTURE_SKEW_MS = 5 * 60 * 1000;

/**
 * Is this a *just-created* account (vs a returning session being restored)?
 *
 * A genuine signup resolves authed within seconds-to-minutes of `created_at`;
 * a returning user's restored session carries a `created_at` days/months old.
 * Missing/unparseable timestamps return `false` — we never fire a "signup" we
 * cannot confirm is fresh (biases the conversion metric toward purity).
 */
export const isRecentAccount = (
  createdAt: string | null | undefined,
  nowMs: number,
  windowMs: number = SIGNUP_RECENT_WINDOW_MS,
): boolean => {
  if (!createdAt) return false;
  const created = Date.parse(createdAt);
  if (Number.isNaN(created)) return false;
  const age = nowMs - created;
  // Allow small negative age (client/server clock skew) for genuinely new rows.
  return age >= -SIGNUP_FUTURE_SKEW_MS && age < windowMs;
};

/**
 * Fire `signup_completed` at most once per genuine signup.
 *
 * Replaces the raw `trackSignupCompleted` call in AuthContext, which re-fired
 * on every cold load because its `wasGuest` gate trusts an in-memory ref that
 * resets on mount (PostHog 30d: 380 events / 9 users). Two guards:
 *   1. recency — old accounts (returning users) are excluded outright;
 *   2. dedup — a per-device userId set, so reloads and multi-account devices
 *      each count a given account only once.
 * PostHog-only since t_b6131f7d (see trackSignupCompleted): Growth Radar's
 * copy is emitted once per account by the server. Callers must skip anonymous
 * users entirely (is_anonymous) — an anonymous classroom session is not a
 * signup; AuthProvider enforces this via isCountableSignupUser.
 * Returns whether the event was emitted (for callers/tests).
 */
export const maybeTrackSignupCompleted = (args: {
  userId: string;
  createdAt?: string | null;
  source?: string;
  nowMs?: number;
  recentWindowMs?: number;
}): boolean => {
  const { userId, createdAt, source = 'unknown', nowMs = Date.now(), recentWindowMs } = args;
  if (typeof window === 'undefined' || !userId) return false;
  if (!isRecentAccount(createdAt, nowMs, recentWindowMs)) return false;

  try {
    const raw = localStorage.getItem(SIGNUP_COUNTED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const counted: string[] = Array.isArray(parsed) ? parsed : [];
    if (counted.includes(userId)) return false;
    // Cap to bound storage (multi-account dev devices) — keep most recent 50.
    localStorage.setItem(SIGNUP_COUNTED_KEY, JSON.stringify([...counted, userId].slice(-50)));
  } catch {
    // localStorage unavailable (private mode / quota). The recency guard still
    // blocks old accounts; without dedup we may re-emit on reloads within the
    // window — best-effort, far better than the unbounded pre-fix re-fire.
  }

  trackSignupCompleted(source);
  return true;
};
