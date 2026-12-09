import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchQuickPlayFunnel,
  PostHogQueryError,
  QUICK_PLAY_BASELINE_2026_12_06,
  QUICK_PLAY_BAIL_STEPS,
  queryPostHogHogQL,
} from '../quickPlayFunnel';

const OK_ROWS = {
  results: [
    ['growth:mode_selected', 12],
    ['growth:board_fetch_started', 11],
    ['growth:round_started', 9],
    ['growth:round_completed', 8],
    ['quick_play_bail', 5],
  ],
};

const OK_BAIL_ROWS = {
  results: [
    ['board_loading', 3],
    ['mode_selected', 1],
    ['round_started', 1],
  ],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('queryPostHogHogQL', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(OK_ROWS)));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('POSTs the HogQL query with the bearer key', async () => {
    await queryPostHogHogQL('phx_test', 'SELECT 1', { projectId: 151059 });
    const fetchMock = vi.mocked(fetch);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://eu.posthog.com/api/projects/151059/query/');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer phx_test');
    expect(JSON.parse(String(init.body))).toEqual({ query: { kind: 'HogQLQuery', query: 'SELECT 1' } });
  });

  it('throws a loud PostHogQueryError on 403 authentication_failed instead of returning null', async () => {
    vi.stubGlobal('fetch', vi.fn(async () =>
      jsonResponse({ type: 'authentication_failed', code: 'authentication_failed', detail: 'Invalid API key' }, 403)));
    const error = await queryPostHogHogQL('phx_dead', 'SELECT 1').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PostHogQueryError);
    const phError = error as PostHogQueryError;
    expect(phError.status).toBe(403);
    expect(phError.code).toBe('authentication_failed');
    expect(phError.message).toContain('POSTHOG_PERSONAL_API_KEY');
    expect(phError.message).toContain('re-mint');
  });

  it('throws on other non-OK statuses with the status and detail', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ detail: 'project not found' }, 404)));
    const error = await queryPostHogHogQL('phx_test', 'SELECT 1').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PostHogQueryError);
    expect((error as PostHogQueryError).status).toBe(404);
    expect((error as PostHogQueryError).message).toContain('project not found');
  });
});

describe('fetchQuickPlayFunnel', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { query: { query: string } };
      return jsonResponse(body.query.query.includes('properties.step') ? OK_BAIL_ROWS : OK_ROWS);
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('throws before any fetch when the API key is missing', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const error = await fetchQuickPlayFunnel(undefined).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PostHogQueryError);
    expect((error as PostHogQueryError).code).toBe('missing_api_key');
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it('queries all funnel events and bail-by-step for the window', async () => {
    await fetchQuickPlayFunnel('phx_test', { days: 7 });
    const queries = vi.mocked(fetch).mock.calls.map(
      (call) => (JSON.parse(String((call[1] as RequestInit).body)) as { query: { query: string } }).query.query,
    );
    expect(queries).toHaveLength(2);
    expect(queries[0]).toContain('growth:mode_selected');
    expect(queries[0]).toContain('growth:board_fetch_started');
    expect(queries[0]).toContain('growth:round_started');
    expect(queries[0]).toContain('growth:round_completed');
    expect(queries[0]).toContain('quick_play_bail');
    expect(queries[0]).toContain('INTERVAL 7 DAY');
    expect(queries[0]).toContain("properties.$host = 'www.lexiclash.live'");
    expect(queries[1]).toContain('properties.step');
  });

  it('parses counts, locates the vanish step and computes the untracked bail rate', async () => {
    const report = await fetchQuickPlayFunnel('phx_test');
    expect(report.funnel).toEqual({
      modeSelected: 12,
      boardFetchStarted: 11,
      roundStarted: 9,
      roundCompleted: 8,
    });
    expect(report.bailTotal).toBe(5);
    // every QUICK_PLAY_BAIL_STEPS key is present, missing steps default to 0
    for (const step of QUICK_PLAY_BAIL_STEPS) {
      expect(report.bailByStep).toHaveProperty(step);
    }
    expect(report.bailByStep.board_loaded).toBe(0);
    // biggest cohort vanishes while the board loads
    expect(report.bailStep).toBe('board_loading');
    // 5 bails, 12 mode_selected → 0 untracked
    expect(report.untrackedBailRate).toBe(0);
    expect(report.gapClosed).toBe(true);
    expect(report.baseline).toEqual(QUICK_PLAY_BASELINE_2026_12_06);
    expect(report.roundCompletedExceedsRoundStarted).toBe(false);
  });

  it('reports the baseline-shaped gap when bails outnumber mode_selected', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { query: { query: string } };
      if (body.query.query.includes('properties.step')) {
        return jsonResponse({ results: [['mode_selected', 28], ['board_loading', 3]] });
      }
      return jsonResponse({
        results: [
          ['growth:mode_selected', 3],
          ['quick_play_bail', 31],
        ],
      });
    }));
    const report = await fetchQuickPlayFunnel('phx_test');
    expect(report.funnel.modeSelected).toBe(3);
    expect(report.bailTotal).toBe(31);
    expect(report.untrackedBailRate).toBeCloseTo(28 / 31);
    expect(report.gapClosed).toBe(false);
  });

  it('flags round_completed exceeding round_started', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { query: { query: string } };
      if (body.query.query.includes('properties.step')) return jsonResponse({ results: [] });
      return jsonResponse({
        results: [
          ['growth:mode_selected', 10],
          ['growth:round_started', 4],
          ['growth:round_completed', 6],
        ],
      });
    }));
    const report = await fetchQuickPlayFunnel('phx_test');
    expect(report.roundCompletedExceedsRoundStarted).toBe(true);
  });
});
