// Challenge rows need sign-in. The board seed still rides in the URL, so a
// guest share opens the same board for a signed-out friend.
import posthog from '@/lib/analytics/lazyPosthog';
import { RESULTS_LOOP_EVENTS, buildSeededChallengeUrl } from '@/lib/quickPlay/seededChallengeLink';
import { trackShareCompleted, type ShareMethod } from '@/utils/share';
import { shareWithFallback, type ShareResult } from '@/utils/shareWithFallback';
import { buildQuickShareText } from './quickShareText';
import type { QuickMode, QuickRoundResult } from './types';

const SHARE_UTM = 'utm_source=share&utm_medium=quick_results';

const siteOrigin = (origin?: string) =>
  origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://www.lexiclash.live');

export function buildChallengeUrl(challengeId: string, locale: string, origin?: string): string {
  return `${siteOrigin(origin)}/${locale}/quick-play?challenge=${challengeId}&${SHARE_UTM}&utm_campaign=challenge`;
}

export function buildResultUrl(mode: QuickMode, locale: string, origin?: string): string {
  return `${siteOrigin(origin)}/${locale}/quick-play?mode=${mode}&${SHARE_UTM}&utm_campaign=${mode}`;
}

async function createChallengeId(result: QuickRoundResult): Promise<string | null> {
  try {
    const res = await fetch('/api/quick-play/challenge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: result.mode,
        seed: result.seed,
        score: result.score,
        scorePct: result.scorePct,
      }),
    });
    if (!res.ok) return null;
    return (await res.json()).id ?? null;
  } catch {
    return null;
  }
}

export interface ShareQuickResultInput {
  result: QuickRoundResult;
  locale: string;
  t: (key: string, params?: Record<string, string>) => string;
  isGuest: boolean;
  dayStreak: number;
  /** Sender's display name — rides the URL so the recipient's banner names them. */
  senderName?: string | null;
}

export async function shareQuickResult({
  result,
  locale,
  t,
  isGuest,
  dayStreak,
  senderName = null,
}: ShareQuickResultInput): Promise<ShareResult> {
  const challengeId = isGuest ? null : await createChallengeId(result);
  // Seed rides in the URL. A signed-out friend plays this board even when no
  // challenge row exists (guest sender, or the row API failed).
  const url = buildSeededChallengeUrl({
    origin: siteOrigin(),
    locale,
    mode: result.mode,
    seed: result.seed,
    score: result.score,
    scorePct: result.scorePct,
    name: senderName,
    challengeId,
  });
  posthog.capture(RESULTS_LOOP_EVENTS.created, {
    mode: result.mode,
    seed: result.seed,
    score: result.score,
    score_pct: result.scorePct,
    signed_in: !isGuest,
    has_row: Boolean(challengeId),
    surface: 'quick_results',
  });
  const text = `${buildQuickShareText({
    mode: result.mode,
    score: result.score,
    scorePct: result.scorePct,
    words: result.words ?? [],
    targetWordFound: result.targetWordFound,
    dayStreak,
    t,
  })}\n`;

  const shareText = `${text}${url}`;
  // Desktop Chrome/Edge share targets keep `text` and drop the separate `url`
  // field. The link has to be in the text or it never leaves the device.
  const hadShareSheet = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const outcome = await shareWithFallback({
    title: t('quickPlay.solo.shareTitle'),
    text: shareText,
    url,
    clipboardText: shareText,
  });

  // Guests have no row, but the share still happened — the funnel was blind
  // there (quick_play_challenge_shared only fired when a row existed).
  posthog.capture('quick_play_challenge_shared', {
    mode: result.mode,
    seed: result.seed,
    scorePct: result.scorePct,
    outcome,
    has_row: Boolean(challengeId),
  });

  const method: ShareMethod | null =
    outcome === 'shared' ? 'web_share_api' : outcome === 'copied' ? (hadShareSheet ? 'fallback_clipboard' : 'clipboard') : null;
  if (method) trackShareCompleted(method, { surface: 'quick_results', mode: result.mode });

  return outcome;
}
