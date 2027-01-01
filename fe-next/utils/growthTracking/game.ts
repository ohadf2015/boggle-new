import {
  activeGameTiming,
  consumeResumedAfterHidden,
  isGameActive,
  markGameActive,
  markGameInactive,
  setAbandonPersistSink,
} from '@/utils/abandonOnPagehide';
import { persistEventBeacon } from '@/utils/analyticsBeacon';
import { clearPendingActivation, isActivationCaptureArmed, stashPendingActivation } from '@/utils/activationGate';
import { trackEvent as trackGA4Event } from '@/components/GoogleAnalytics';
import { postWithAuth } from '@/utils/authFetch';
import { consumeFirstWinClockSeconds, markFirstWinPromptPending, stampFirstWinClockStart } from '@/lib/retention/firstWin';
import {
  setPostHogUserProps,
  setPostHogUserPropsOnce,
  trackRageQuit,
  trackSessionDepth,
} from '@/utils/posthogEngagement';
import { signalGameEnded } from '@/lib/ads/gameEndSignal';
import { markHolidayPlayed } from '@/lib/holidayEvent/markHolidayPlayed';
import { noteHolidayGame } from '@/lib/holidays/holidayClient';
import { consumeAccountFirstGamePending } from '@/lib/retention/accountFirstGame';
import { incrementGamesCompletedCount, readGamesCompletedCount } from '@/utils/gamesCompletedCount';
import { incrementGamesPlayed } from '@/utils/pushNotifications/categoryPreferences';
import { trackRetentionPlay } from '@/lib/retention/tracking';
import { awardGameEnd } from '@/lib/playGames/awardPlayGames';
import { maybeRequestReviewAfterWin } from '@/utils/nativeReview';
import { getCurrentLanguage, trackGrowthEvent } from './core';

// Guards `trackGameEnd` to one emission per mode per `trackGameStart`.
// Keyed BY MODE, not global: a single flag ate the 2nd and 3rd of three
// different modes ending in a row (caught by
// `growthTracking.pushPromptGamesPlayed.test.ts`), which is an undercount —
// the failure mode worse than the double-count this guards against. The set
// holds at most one entry per game mode, a small fixed vocabulary.
// Mid-game exits reach analytics_events too, not only consent-gated PostHog.
// The unload path needs the synchronous beacon; the regular persist awaits a token.
setAbandonPersistSink((event, payload) => persistEventBeacon(event, payload));

const endEmittedModes = new Set<string>();

// Optional per-round dedupe for multiplayer. HostView/PlayerView and the
// results screen can both try to complete the same round; pass extras.roundId
// (gameSessionId) so only one lands. Round-keyed so back-to-back MP rounds of
// the same mode still count even when a joiner missed trackGameStart.
const endEmittedRoundIds = new Set<string>();

// Modes whose current MP end landed WITHOUT a roundId (PlayerView's
// useGameEndTelemetry, which fires when the view survives to the rising edge).
// The Results screen then reports the same round WITH a roundId; without this
// slot the keyed branch skipped the mode guard and double-counted
// game_completed (and total_games_played) for every player whose PlayerView
// did fire. The keyed emit consumes the slot, so the next keyed round lands.
const endEmittedUnkeyedMpModes = new Set<string>();

/**
 * Post-results inline signup CTA (`results_inline`, after #1247's soft sheet
 * graded FAIL: 20 shown / 0 clicks). The inline card must never render before
 * `growth:game_completed` and never mid-round, so trackGameEnd stamps a
 * completion signal (memory + sessionStorage for results-page reloads) and
 * broadcasts it; results surfaces can mount a tick before trackGameEnd runs
 * (see #1260), so the card listens for the broadcast instead of racing it.
 */
export const GAME_COMPLETED_SIGNAL = 'lexiclash:game-completed';
const GAME_COMPLETED_AT_KEY = 'lexiclash_last_game_completed_at';
let lastGameCompletedAt: number | null = null;

export const markGameCompletedSignal = (nowMs: number = Date.now()): void => {
  lastGameCompletedAt = nowMs;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(GAME_COMPLETED_AT_KEY, String(nowMs));
  } catch {
    /* storage unavailable — in-memory signal still works */
  }
  try {
    window.dispatchEvent(new CustomEvent(GAME_COMPLETED_SIGNAL, { detail: { at: nowMs } }));
  } catch {
    /* never block the game path */
  }
};

export const getLastGameCompletedAt = (): number | null => {
  if (lastGameCompletedAt !== null) return lastGameCompletedAt;
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(GAME_COMPLETED_AT_KEY);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
};

/** True only once a game has emitted `game_completed` and no round is live. */
export const isPostGameCompleted = (): boolean =>
  getLastGameCompletedAt() !== null && !isGameActive();

export const __resetGameCompletedSignalForTests = (): void => {
  lastGameCompletedAt = null;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(GAME_COMPLETED_AT_KEY);
  } catch {
    /* noop */
  }
};

// In-memory session game counter — resets on tab reload, which is the
// correct granularity for "binge session" analysis.
let sessionGameCount = 0;

const REFERRAL_REPORTED_KEY = 'lexiclash_referral_first_game';
/** The server pays by saved games, and a game is saved just after it ends. */
const REFERRAL_REPORT_DELAY_MS = 5000;

/**
 * Pay the referrer, if this player arrived through someone's link. Runs again on
 * the next game until the server has settled it, and never blocks a game.
 * `requireSession`: most first games are played logged out, and a request without
 * a session was the most common network error in session replay.
 */
const reportFirstGameToReferrer = async (): Promise<void> => {
  try {
    const res = await postWithAuth('/api/referral/milestone', { milestone: 'first_game_played' }, { requireSession: true });
    if (res.ok && (await res.json()).success) localStorage.setItem(REFERRAL_REPORTED_KEY, '1');
  } catch {
    /* the next game reports it again */
  }
};

/**
 * Fire activation funnel events once per device.
 *
 * Callers: trackGameEnd (all modes), tutorial completion (engineered win),
 * and the first valid word in the shared single-player core. A finished
 * timer is `game_completed`; activation is "they played".
 * Dedup via localStorage so whichever fires first wins the slot — but only
 * after PostHog will keep the capture. Burning the slot on a pre-init drop
 * is how completers show `game_completed` and never `first_game_played`.
 */
export const markFirstGameActivation = (args: {
  won: boolean;
  score: number;
  wordCount: number;
  mode: string;
}): void => {
  if (typeof window === 'undefined') return;
  if (!isActivationCaptureArmed()) {
    stashPendingActivation(args);
    return;
  }
  const { won, score, wordCount, mode } = args;
  const playedKey = 'lexiclash_first_game_played';
  const wonKey = 'lexiclash_first_game_won';

  try {
    clearPendingActivation();
    if (!localStorage.getItem(playedKey)) {
      localStorage.setItem(playedKey, '1');
      trackGrowthEvent('first_game_played', { score, wordCount, gameMode: mode });
      trackGA4Event('funnel_first_game', { mode });
    }
    if (!localStorage.getItem(REFERRAL_REPORTED_KEY)) setTimeout(reportFirstGameToReferrer, REFERRAL_REPORT_DELAY_MS);
    if (won && !localStorage.getItem(wonKey)) {
      localStorage.setItem(wonKey, '1');
      // First-win-fast: how long from first game start to this win (D1 target
      // is a win-feeling moment inside 60s). Null when the clock never stamped.
      const timeToFirstWinSec = consumeFirstWinClockSeconds();
      trackGrowthEvent('first_game_won', {
        score,
        wordCount,
        gameMode: mode,
        time_to_first_win_sec: timeToFirstWinSec,
        under_60s: timeToFirstWinSec != null ? timeToFirstWinSec < 60 : undefined,
      });
      // Re-engagement: arm the push-opt-in prompt to fire right after the win
      // (PushNotificationPrompt listens for FIRST_WIN_EVENT / polls the flag).
      markFirstWinPromptPending();
    }
  } catch {
    /* localStorage unavailable (private mode, quota) — activation best-effort */
  }
};

/**
 * Marketing-name → engine-name vocab map for the home screen mode cards.
 *
 * `trackModeSelected` receives the marketing name (what the card says, e.g.
 * "quickPlay", "arena"). `trackGameStart` receives the engine name (e.g.
 * "singleplayer", "multiplayer"). Without a translation, PostHog funnels
 * broken-down by either prop never link the two events, hiding the real
 * conversion (PostHog 2026-04-27 sweep: blast 27→0, connections 18→0).
 *
 * Add new mode cards here whenever a marketing label diverges from its engine
 * label. If marketing == engine, you can omit the entry — `engineModeFor`
 * falls back to the input.
 */
const MODE_SELECTED_TO_ENGINE: Record<string, string> = {
  quickPlay: 'singleplayer',
  practice: 'singleplayer',
  arena: 'multiplayer',
  // identity-mapped (kept explicit for self-documentation):
  blast: 'blast',
  adventure: 'adventure',
  connections: 'connections',
  brainGym: 'brainGym',
};

export function engineModeFor(uiMode: string): string {
  return MODE_SELECTED_TO_ENGINE[uiMode] ?? uiMode;
}

/**
 * Track game start across any mode (SP, MP, daily, adventure, drill, blast)
 */
// Classroom live Word Craft runs under the engine id 'wordcraft'; reports count it with solo Word Craft.
const MODE_ALIASES: Record<string, string> = { wordcraft: 'word-craft' };

export const trackGameStart = (
  rawMode: string,
  extras: Record<string, unknown> = {}
): void => {
  const mode = MODE_ALIASES[rawMode] ?? rawMode;
  sessionGameCount += 1;
  // Re-arm this mode's one-end-per-start guard in trackGameEnd.
  endEmittedModes.delete(mode);
  endEmittedUnkeyedMpModes.delete(mode);
  // gameMode/engineMode defaults first so MP callers' explicit engineMode:'multiplayer'
  // + gameMode:'<resolved>' override them (nightly splits MP rounds by mode). The
  // canonical `mode` goes LAST so extras can never clobber it — matches trackGameEnd's
  // ordering and the mode-property contract test.
  trackGrowthEvent('game_started', {
    gameMode: mode,
    engineMode: mode,
    ...extras,
    mode,
  });
  trackSessionDepth(sessionGameCount);
  const spMode =
    typeof extras.sp_mode === 'string'
      ? extras.sp_mode
      : typeof extras.subMode === 'string'
        ? extras.subMode
        : undefined;
  markGameActive(mode, {
    sp_mode: spMode,
    words_found: typeof extras.words_found === 'number' ? extras.words_found : 0,
    landing_path: typeof extras.landing_path === 'string' ? extras.landing_path : undefined,
    gameCode: typeof extras.gameCode === 'string' && extras.gameCode ? extras.gameCode : undefined,
    isMultiplayer: extras.isMultiplayer === true ? true : undefined,
    daily_restored: typeof extras.daily_restored === 'boolean' ? extras.daily_restored : undefined,
  });
  // First-win-fast: start the clock on a brand-new player's first game so the
  // eventual `first_game_won` carries time_to_first_win_sec (target: <60s).
  stampFirstWinClockStart();
};

/**
 * Track game completion across any mode
 */
export const trackGameEnd = (
  rawMode: string,
  score: number,
  wordCount: number,
  completed: boolean,
  durationSec?: number,
  extras: Record<string, unknown> = {}
): void => {
  const mode = MODE_ALIASES[rawMode] ?? rawMode;
  // One end per start. Callers re-report a finished game more often than you
  // would think: `useSaveDrillResult` emits on every call with no client guard,
  // and word-craft's `gameEndTrackedRef` is per component instance, so a remount
  // re-arms it. Production 90d, $host-filtered:
  //   brain-drill  79 starts / 123 completions (6.47 per session vs 3.95 starts)
  //   word-craft   34 starts / 121 completions (24.2 per session vs 4.86 starts)
  // Both modes DO call `trackGameStart`, so this was never a missing start — it
  // was a duplicated end, which also double-credited `total_games_played` and
  // `games_completed` person properties. Guarding here covers every mode instead
  // of leaving the next one to rediscover it (Class 3 in
  // `.claude/rules/60-recurring-pitfalls.md`).
  //
  // Deliberately keyed to "since the last start", not "ever": a drill session
  // legitimately plays ~4 games in a row, and a mode that never calls
  // `trackGameStart` still gets its first end through — silencing it would trade
  // a double-count for a silent undercount, which is the worse failure.
  const roundIdRaw = extras.roundId;
  const roundId =
    typeof roundIdRaw === "string" || typeof roundIdRaw === "number"
      ? String(roundIdRaw)
      : undefined;
  if (roundId) {
    if (endEmittedRoundIds.has(roundId)) return;
    endEmittedRoundIds.add(roundId);
    // Same round already completed via the unkeyed PlayerView path.
    if (endEmittedUnkeyedMpModes.has(mode)) {
      endEmittedUnkeyedMpModes.delete(mode);
      return;
    }
  } else if (endEmittedModes.has(mode)) {
    return;
  } else if (extras.isMultiplayer === true) {
    endEmittedUnkeyedMpModes.add(mode);
  }
  // Always mark the mode slot when we emit, so a later non-roundId caller for
  // the same start still collapses (HostView effect + Results without roundId).
  endEmittedModes.add(mode);

  // Read before clearing: seconds to the first word, for the admin game log.
  const timing = activeGameTiming();
  // Game lifecycle ended (either path) — clear active flag so a later pagehide
  // does not double-emit `game_abandoned`.
  markGameInactive();
  signalGameEnded();

  // Activation must land BEFORE game_completed on the same tick. Ordered
  // funnels (PostHog + Growth Radar) with first_game_played → game_completed
  // dropped ~94% of finishers when game_completed was timestamped first.
  if (completed) {
    markFirstGameActivation({
      won: extras.isWinner === true,
      score,
      wordCount,
      mode,
    });
  }

  // A hidden/pagehide abandon may already have gone out for this round (mobile
  // tabs backgrounded mid-game). If the player came back and finished, stamp
  // the completion so funnels can drop the earlier abandon instead of
  // double-counting churn.
  const resumedAfterHidden = completed ? consumeResumedAfterHidden() : false;

  trackGrowthEvent(completed ? 'game_completed' : 'game_abandoned', {
    ...timing,
    ...extras,
    ...(resumedAfterHidden ? { resumed_after_hidden: true } : {}),
    mode,
    gameMode: mode,
    score,
    wordCount,
    durationSec,
  });
  // results_inline signup CTA gate: only after a real game_completed.
  if (completed) {
    markGameCompletedSignal();
    void markHolidayPlayed();
    void noteHolidayGame(wordCount);
    // Once per fresh account. No-op when no signup armed it.
    const firstAccountGame = consumeAccountFirstGamePending();
    if (firstAccountGame) {
      trackGrowthEvent('account_first_game', {
        mode,
        signup_surface: firstAccountGame.surface,
      });
    }
  }

  // Lifetime person properties — enable cohort slicing in PostHog
  // (e.g. "players with ≥10 games" × "first_mode_played = adventure").
  if (completed) {
    incrementGamesCompletedCount();
    incrementGamesPlayed();
    setPostHogUserProps({
      total_games_played: readGamesCompletedCount(),
      last_played_at: new Date().toISOString(),
      last_mode: mode,
      last_score: score,
    });
    setPostHogUserPropsOnce({
      first_mode_played: mode,
      first_played_at: new Date().toISOString(),
    });

    // Daily retention streak: every completed game counts as "played today"
    // (D1 habit loop). Idempotent within a UTC day; emits streak_day_recorded
    // / streak_freeze_used / streak_broken / streak_milestone.
    trackRetentionPlay({ mode });

    // Award Play Games Services leaderboard score + achievements.
    // Fire-and-forget; the bridge is a no-op off Android and never throws.
    void awardGameEnd({
      mode,
      score,
      wordCount,
      isWinner: extras.isWinner === true,
      language: getCurrentLanguage() ?? undefined,
    });

    // Seed reviews: on a win, maybe surface the native Play review sheet.
    // Self-gated (win-threshold + throttle), native-Android-only, never throws.
    if (extras.isWinner === true) void maybeRequestReviewAfterWin();
  } else if (durationSec !== undefined && durationSec < 15) {
    // Rage-quit: abandoned a game within 15s — strong onboarding-friction signal.
    trackRageQuit({ mode, durationMs: durationSec * 1000, wordsFound: wordCount });
  }
};

/**
 * Track game end due to error/crash/disconnect.
 * Emits game_abandoned with error_reason recorded in metadata.
 * Intended for catastrophic client-side errors that terminate a session.
 *
 * @param mode - Game mode
 * @param errorReason - Human-readable error reason (e.g. 'connection_lost', 'crash_detected')
 * @param extras - Optional additional metadata (merged into event data)
 */
export const trackGameError = (
  mode: string,
  errorReason: string,
  extras: Record<string, unknown> = {}
): void => {
  trackGameEnd(mode, 0, 0, false, undefined, {
    ...extras,
    errorReason,
    error_reason: errorReason, // Alias for backend clarity
  });
};
