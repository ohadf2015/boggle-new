/**
 * Read-only PostHog verification of the quick-play funnel.
 *
 * P1 (2026-12-09): PostHog personal API key was invalid (403
 * authentication_failed), which blocked every read of the funnel
 * instrumentation shipped for QuickPlayHub. Worse, a dead key is
 * indistinguishable from "no events" — a silent no-op. These helpers fail
 * LOUDLY on auth errors (PostHogQueryError naming the key) so verification can
 * never again read as an empty funnel.
 *
 * Events: the growth:* twins from utils/growthTracking plus the raw
 * quick_play_bail capture (components/quick-play/useRoundFunnel.ts).
 */

export const POSTHOG_API_BASE = 'https://eu.posthog.com';
export const POSTHOG_PROJECT_ID = 151059;

export const QUICK_PLAY_FUNNEL_EVENT_NAMES = {
  modeSelected: 'growth:mode_selected',
  boardFetchStarted: 'growth:board_fetch_started',
  roundStarted: 'growth:round_started',
  roundCompleted: 'growth:round_completed',
  bail: 'quick_play_bail',
} as const;

/** Funnel order of quick_play_bail.step values (useRoundFunnel QuickPlayBailStep). */
export const QUICK_PLAY_BAIL_STEPS = ['mode_selected', 'board_loading', 'board_loaded', 'round_started'] as const;

/** 2026-12-06 baseline, 7d read: 3 growth:mode_selected vs 31 quick_play_bail. */
export const QUICK_PLAY_BASELINE_2026_12_06 = { modeSelected: 3, bail: 31 };

/** Bails with no mode_selected twin are "untracked"; the fix should land this under 20%. */
export const QUICK_PLAY_GAP_CLOSED_THRESHOLD = 0.2;

export class PostHogQueryError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, detail: string) {
    super(`PostHog query failed (${status} ${code}): ${detail}`);
    this.name = 'PostHogQueryError';
    this.status = status;
    this.code = code;
  }
}

function posthogQueryUrl(projectId: number): string {
  return `${POSTHOG_API_BASE}/api/projects/${projectId}/query/`;
}

/** Run one HogQL query. Never returns null on failure — always throws. */
export async function queryPostHogHogQL(
  apiKey: string,
  hogql: string,
  opts: { projectId?: number } = {},
): Promise<unknown[][]> {
  const res = await fetch(posthogQueryUrl(opts.projectId ?? POSTHOG_PROJECT_ID), {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query: hogql } }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    // Class 4 guard: a dead key must never read as "no events".
    let code = `http_${res.status}`;
    let detail = res.statusText;
    try {
      const body = await res.json() as { code?: string; detail?: string };
      if (body.code) code = body.code;
      if (body.detail) detail = body.detail;
    } catch {
      // Keep the status-derived detail when the body is not JSON.
    }
    const hint = res.status === 401 || res.status === 403
      ? ' POSTHOG_PERSONAL_API_KEY is invalid or expired — re-mint a personal API key in PostHog (Expires: Never) and update the env.'
      : '';
    throw new PostHogQueryError(res.status, code, `${detail}.${hint}`);
  }
  const json = await res.json() as { results?: unknown[][] };
  return json.results ?? [];
}

export interface QuickPlayFunnelReport {
  days: number;
  host: string;
  funnel: {
    modeSelected: number;
    boardFetchStarted: number;
    roundStarted: number;
    roundCompleted: number;
  };
  bailTotal: number;
  bailByStep: Record<(typeof QUICK_PLAY_BAIL_STEPS)[number], number>;
  /** Step with the most bails — where users vanish. null when nobody bailed. */
  bailStep: (typeof QUICK_PLAY_BAIL_STEPS)[number] | 'other' | null;
  /** Share of bails with no growth:mode_selected twin (baseline shape: ~90%). */
  untrackedBailRate: number;
  gapClosed: boolean;
  roundCompletedExceedsRoundStarted: boolean;
  baseline: typeof QUICK_PLAY_BASELINE_2026_12_06;
}

function sanitizeDays(days: number): number {
  if (!Number.isFinite(days)) return 7;
  return Math.max(1, Math.min(90, Math.trunc(days)));
}

function sanitizeHost(host: string): string {
  if (!/^[\w.-]+$/.test(host)) throw new Error(`quick-play funnel: unsafe host "${host}"`);
  return host;
}

/** Counts per funnel event + quick_play_bail grouped by step, for the window. */
export async function fetchQuickPlayFunnel(
  apiKey: string | undefined,
  opts: { days?: number; host?: string; projectId?: number } = {},
): Promise<QuickPlayFunnelReport> {
  if (!apiKey) {
    throw new PostHogQueryError(
      0,
      'missing_api_key',
      'POSTHOG_PERSONAL_API_KEY is not set — re-mint a personal API key in PostHog (Expires: Never) and export it to run the quick-play funnel verification.',
    );
  }
  const days = sanitizeDays(opts.days ?? 7);
  const host = sanitizeHost(opts.host ?? 'www.lexiclash.live');
  const projectId = opts.projectId ?? POSTHOG_PROJECT_ID;

  const eventList = Object.values(QUICK_PLAY_FUNNEL_EVENT_NAMES)
    .map((e) => `'${e}'`)
    .join(', ');
  const scope = `FROM events WHERE properties.$host = '${host}' AND timestamp >= now() - INTERVAL ${days} DAY`;

  const rows = await queryPostHogHogQL(
    apiKey,
    `SELECT event, count() AS n ${scope} AND event IN (${eventList}) GROUP BY event`,
    { projectId },
  );
  const bailRows = await queryPostHogHogQL(
    apiKey,
    `SELECT properties.step AS step, count() AS n ${scope} AND event = '${QUICK_PLAY_FUNNEL_EVENT_NAMES.bail}' GROUP BY step`,
    { projectId },
  );

  const counts = new Map(rows.map((r) => [String(r[0]), Number(r[1]) || 0]));
  const funnel = {
    modeSelected: counts.get(QUICK_PLAY_FUNNEL_EVENT_NAMES.modeSelected) ?? 0,
    boardFetchStarted: counts.get(QUICK_PLAY_FUNNEL_EVENT_NAMES.boardFetchStarted) ?? 0,
    roundStarted: counts.get(QUICK_PLAY_FUNNEL_EVENT_NAMES.roundStarted) ?? 0,
    roundCompleted: counts.get(QUICK_PLAY_FUNNEL_EVENT_NAMES.roundCompleted) ?? 0,
  };

  const bailByStep = Object.fromEntries(QUICK_PLAY_BAIL_STEPS.map((s) => [s, 0])) as Record<
    (typeof QUICK_PLAY_BAIL_STEPS)[number],
    number
  >;
  let other = 0;
  for (const r of bailRows) {
    const step = String(r[0]);
    const n = Number(r[1]) || 0;
    if (step in bailByStep) bailByStep[step as keyof typeof bailByStep] += n;
    else other += n;
  }
  const bailTotal = Object.values(bailByStep).reduce((a, b) => a + b, 0) + other;

  let bailStep: QuickPlayFunnelReport['bailStep'] = null;
  let bailStepMax = 0;
  for (const step of QUICK_PLAY_BAIL_STEPS) {
    if (bailByStep[step] > bailStepMax) {
      bailStepMax = bailByStep[step];
      bailStep = step;
    }
  }
  if (other > bailStepMax) bailStep = 'other';

  const untrackedBailRate = bailTotal > 0 ? Math.max(0, bailTotal - funnel.modeSelected) / bailTotal : 0;

  return {
    days,
    host,
    funnel,
    bailTotal,
    bailByStep,
    bailStep,
    untrackedBailRate,
    gapClosed: untrackedBailRate < QUICK_PLAY_GAP_CLOSED_THRESHOLD,
    roundCompletedExceedsRoundStarted: funnel.roundCompleted > funnel.roundStarted,
    baseline: QUICK_PLAY_BASELINE_2026_12_06,
  };
}
