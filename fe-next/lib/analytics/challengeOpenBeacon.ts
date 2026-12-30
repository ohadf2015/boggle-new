/**
 * Cookieless challenge_opened.
 *
 * The SDK capture on landing is queued and flushed into
 * opt_out_capturing_by_default. A recipient who has not accepted cookies —
 * almost every viral open — never produces the event. Same legal footing as
 * page_cold_start: no consent gate, no cookie, no person profile. The
 * distinct_id is a throwaway per open.
 */
import { hideUrlSecrets } from './hideUrlSecrets';
import { posthogApiHost } from './posthogApiHost';

export const CHALLENGE_OPENED_EVENT = 'challenge_opened';

export interface ChallengeOpenedBeaconInput {
  apiKey: string;
  distinctId: string;
  mode: string;
  seed: string;
  score: number | null;
  scorePct: number | null;
  source: 'link' | 'row';
  host: string;
  currentUrl: string;
}

export function challengeOpenedCaptureBody(input: ChallengeOpenedBeaconInput): string {
  return JSON.stringify({
    api_key: input.apiKey,
    distinct_id: input.distinctId,
    event: CHALLENGE_OPENED_EVENT,
    properties: {
      mode: input.mode,
      seed: input.seed,
      score: input.score,
      score_pct: input.scorePct,
      source: input.source,
      surface: 'quick_play',
      $host: input.host,
      $current_url: input.currentUrl,
      $lib: 'challenge-open-beacon',
      $process_person_profile: false,
    },
  });
}

export interface SendChallengeOpenedInput {
  mode: string;
  seed: string;
  score?: number | null;
  scorePct?: number | null;
  source: 'link' | 'row';
}

function throwawayId(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return `open-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Direct capture. Does not touch the consent-gated posthog-js queue. */
export function sendChallengeOpened(input: SendChallengeOpenedInput): void {
  if (typeof window === 'undefined') return;
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) return;
  const body = challengeOpenedCaptureBody({
    apiKey,
    distinctId: throwawayId(),
    mode: input.mode,
    seed: input.seed,
    score: input.score ?? null,
    scorePct: input.scorePct ?? null,
    source: input.source,
    host: window.location.hostname,
    currentUrl: hideUrlSecrets(window.location.href),
  });
  const url = `${posthogApiHost(window.location.hostname, process.env.NEXT_PUBLIC_POSTHOG_HOST)}/capture/`;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      if (navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }))) return;
    }
  } catch {
    /* fall through */
  }
  try {
    const p = fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
    if (p && typeof p.catch === 'function') p.catch(() => undefined);
  } catch {
    /* analytics never block the round */
  }
}
