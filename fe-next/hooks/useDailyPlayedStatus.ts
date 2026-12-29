/**
 * useDailyPlayedStatus - Unified daily challenge status across all modes
 *
 * Single source of truth for:
 * - Whether player has played each mode today (wordHunt, wordWheel, wordTower, connections)
 * - Current streak (server-backed for authed, localStorage for guests)
 * - Whether the player has ever finished a daily (newcomer UI)
 *
 * Strategy:
 * 1. Auth still resolving: loading (no guest guess that flips to server state)
 * 2. Authed: one shared /api/daily/status request for every consumer on the
 *    page; skeleton until the first answer, then silent revalidation
 * 3. Guests: localStorage, read before first paint
 * 4. Played flags are per UTC day: a new day drops yesterday's answer. The
 *    day is read from the clock on every render, never from a snapshot: an
 *    app resumed after midnight with no focus or visibility event (Android
 *    WebView) kept yesterday's "all played" answer as today's, so the hub
 *    showed a finished day the server did not know about.
 */

import { useState, useEffect, useLayoutEffect, useCallback, useSyncExternalStore } from 'react';
import { useUtcDay } from '@/hooks/useUtcDay';
import { useAuth } from '@/contexts/AuthContext';
import type { DailyPlayedStatus } from '@/app/api/daily/status/route';
import { getDailyStreak } from '@/utils/dailyChallenge/streaks';
import { getDailyChallengeDate, getSecondsUntilNextDaily } from '@/utils/dailyChallenge/dateUtils';
import { dailyBestKey, isDailyTowerPlayed } from '@/lib/wordTower/dailyBest';
import { utcDateKey } from '@/lib/wordTower/dailySeed';
import { hasPlayedConnectionsToday } from '@/lib/connections/dailyClient';
import { getWordHuntResultKey, getWordWheelResultKey } from '@/utils/dailyChallenge/constants';
import { hasSupabaseSession } from '@/utils/onboardingStorage';
import { playedBlastToday } from '@/components/v2/dailyMark';
import { ALL_LANGUAGES } from '@/lib/languageConfig';
import { getWithAuth } from '@/utils/authFetch';

type PlayedToday = DailyPlayedStatus['today'];

const NOTHING_PLAYED: PlayedToday = { wordHunt: false, wordWheel: false, wordTower: false, connections: false };
/** Consumers mounting within this window share the previous answer instead of refetching. */
const FRESH_MS = 5000;
/**
 * A request older than this is treated as lost. A request started just before
 * an app was frozen in the background can stay pending forever; every later
 * ask then waited on it, so the page never learned the day had changed.
 */
const STUCK_MS = 15000;

/**
 * This device's "played today" flags, read from the keys the games actually
 * write: the per-language Word Hunt / Word Wheel result records (any language
 * counts — the server's answer is language-agnostic too), the Connections
 * played marker and the Word Tower daily best.
 */
function getLocalPlayedToday(): PlayedToday {
  const today = getDailyChallengeDate();
  const anyLanguage = (key: (lang: (typeof ALL_LANGUAGES)[number], date: string) => string) =>
    ALL_LANGUAGES.some((lang) => localStorage.getItem(key(lang, today)) !== null);
  return {
    // Blast 3D counts here too: it takes Word Hunt's place in the day.
    wordHunt: anyLanguage(getWordHuntResultKey) || playedBlastToday(today),
    wordWheel: anyLanguage(getWordWheelResultKey),
    // Tower keeps a per-UTC-day best climb; >0 means the daily was played.
    wordTower: isDailyTowerPlayed(localStorage.getItem(dailyBestKey(utcDateKey()))),
    connections: hasPlayedConnectionsToday(),
  };
}

/** Played is monotonic within a day: either source saying "played" wins. */
function mergePlayedToday(a: PlayedToday, b: PlayedToday | null): PlayedToday {
  if (!b) return a;
  return {
    wordHunt: a.wordHunt || b.wordHunt,
    wordWheel: a.wordWheel || b.wordWheel,
    wordTower: a.wordTower || b.wordTower,
    connections: a.connections || b.connections,
  };
}

const anyPlayed = (today: PlayedToday) => today.wordHunt || today.wordWheel || today.wordTower || today.connections;

interface LocalSnapshot {
  day: string;
  today: PlayedToday;
  streak: { current: number; longest: number };
  totalCompleted: number;
}

function readLocal(): LocalSnapshot | null {
  try {
    const streak = getDailyStreak();
    return {
      day: getDailyChallengeDate(),
      today: getLocalPlayedToday(),
      streak: { current: streak.currentStreak, longest: streak.longestStreak },
      totalCompleted: streak.totalDailiesCompleted ?? 0,
    };
  } catch {
    return null; // storage disabled
  }
}

// ── Shared server answer (one request per player per day, for every consumer) ──

interface Entry {
  key: string;
  data: DailyPlayedStatus | null;
  fetchedAt: number;
  settled: boolean;
  failed: boolean;
  inflight: Promise<void> | null;
  inflightSince: number;
}

let entry: Entry | null = null;
let version = 0;
const listeners = new Set<() => void>();

function notify() {
  version += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

const getVersion = () => version;
const getServerVersion = () => 0;

const entryKey = (playerId: string, day: string) => `${playerId}:${day}`;

function revalidate(playerId: string, force = false): Promise<void> {
  const day = getDailyChallengeDate();
  const key = entryKey(playerId, day);
  if (!entry || entry.key !== key) {
    entry = { key, data: null, fetchedAt: 0, settled: false, failed: false, inflight: null, inflightSince: 0 };
  }
  const current = entry;
  if (current.inflight && Date.now() - current.inflightSince < STUCK_MS) return current.inflight;
  if (!force && current.data && Date.now() - current.fetchedAt < FRESH_MS) return Promise.resolve();

  const startedAt = Date.now();
  const request = (async () => {
    try {
      // The day in the URL and no-store: a reused HTTP answer from yesterday
      // would read as "everything played" today.
      // With the bearer token too: the app's WebView does not always send the
      // session cookie, and a signed-out answer would hide the player's progress.
      const response = await getWithAuth(
        `/api/daily/status?userId=${encodeURIComponent(playerId)}&day=${day}`,
        { signal: AbortSignal.timeout(5000), cache: 'no-store' },
      );
      current.failed = !response.ok;
      if (response.ok) {
        const body = (await response.json()) as DailyPlayedStatus;
        // An answer for another day (clock skew around midnight) is not today's.
        if (!body.date || body.date === day) {
          current.data = body;
          current.fetchedAt = Date.now();
        }
      } else {
        console.warn('[useDailyPlayedStatus] status', response.status);
      }
    } catch (error) {
      current.failed = true;
      const name = (error as { name?: string } | null)?.name;
      // A slow network or a frozen background tab, already handled by `failed`.
      if (name === 'TimeoutError' || name === 'AbortError') console.info('[useDailyPlayedStatus] timed out');
      else console.warn('[useDailyPlayedStatus] fetch error:', error);
    } finally {
      current.settled = true;
      // A newer request may have replaced one that looked stuck: leave that one in place.
      if (current.inflightSince === startedAt) current.inflight = null;
      notify();
    }
  })();
  current.inflight = request;
  current.inflightSince = startedAt;
  return request;
}

/**
 * Ask the server again for whoever is signed in on this page, e.g. after a
 * prize claim said the day is not cleared: the hub then shows what the server
 * knows instead of a finished day it cannot pay for.
 */
export function revalidateDailyPlayedStatus(): Promise<void> {
  const playerId = entry?.key.slice(0, entry.key.lastIndexOf(':'));
  return playerId ? revalidate(playerId, true) : Promise.resolve();
}

/** Test-only: drop the shared answer between tests. */
export function __resetDailyPlayedStatusStore() {
  entry = null;
  version = 0;
}

export type DailyPlayedStatusResult = DailyPlayedStatus & {
  /** Has this player ever finished a daily (any mode, any day)? */
  hasPlayedBefore: boolean;
  /** The server never answered: `today` is this device's flags only and the rest is unknown, not zero. */
  failed: boolean;
  /** Silent revalidation: never flips `loading` back on once resolved. */
  refresh: () => Promise<void>;
};

export function useDailyPlayedStatus(): DailyPlayedStatusResult {
  const { user, loading: authLoading = false } = useAuth();
  // A signed-in session is enough: waiting for the profile row as well (what
  // isAuthenticated means) left a player whose profile was slow or missing on
  // this device's played flags alone, never asking the server.
  const playerId = user?.id ?? null;

  useSyncExternalStore(subscribe, getVersion, getServerVersion);
  // Re-render on the UTC rollover and on tab return; the day itself is read
  // from the clock below, so a missed event can never pin yesterday.
  useUtcDay();

  // This device's flags. Read in a layout effect, never during render: the hub
  // SSRs, and touching localStorage there throws / mismatches hydration.
  const [local, setLocal] = useState<LocalSnapshot | null>(null);
  const syncLocal = useCallback(() => setLocal(readLocal()), []);
  // The landing defers auth until first interaction; a device with no saved session is a guest already.
  const [noSession, setNoSession] = useState(false);
  useLayoutEffect(() => {
    setNoSession(!hasSupabaseSession());
  }, []);

  useLayoutEffect(() => {
    syncLocal();
  }, [syncLocal, playerId]);

  // Every mount revalidates (shared within FRESH_MS), as before.
  useEffect(() => {
    if (authLoading || !playerId) return;
    void revalidate(playerId);
  }, [authLoading, playerId]);

  // Tab return / focus re-checks the day and revalidates; a timer rolls the
  // day over at 00:00 UTC for a tab left open.
  useEffect(() => {
    if (authLoading) return undefined;
    const recheck = () => {
      if (document.visibilityState !== 'visible') return;
      syncLocal();
      if (playerId) void revalidate(playerId);
    };
    const rollover = setTimeout(() => {
      syncLocal();
      if (playerId) void revalidate(playerId, true);
    }, (getSecondsUntilNextDaily() + 1) * 1000);
    document.addEventListener('visibilitychange', recheck);
    window.addEventListener('focus', recheck);
    return () => {
      clearTimeout(rollover);
      document.removeEventListener('visibilitychange', recheck);
      window.removeEventListener('focus', recheck);
    };
  }, [authLoading, playerId, syncLocal, local?.day]);

  const refresh = useCallback(async () => {
    syncLocal();
    if (playerId) await revalidate(playerId, true);
  }, [playerId, syncLocal]);

  const day = getDailyChallengeDate();
  const localToday = local && local.day === day ? local.today : null;
  const staleLocal = Boolean(local && local.day !== day);
  const hasEntryForDay = Boolean(playerId && entry && entry.key === entryKey(playerId, day));

  // A new day reached without any event: re-read this device and ask the server.
  useEffect(() => {
    if (staleLocal) syncLocal();
  }, [staleLocal, syncLocal]);
  useEffect(() => {
    if (authLoading || !playerId || hasEntryForDay) return;
    void revalidate(playerId);
  }, [authLoading, playerId, hasEntryForDay, day]);

  const localEver = Boolean(local && (local.totalCompleted > 0 || local.streak.longest > 0));

  if (authLoading && !(noSession && local)) {
    return {
      today: NOTHING_PLAYED,
      streak: { current: 0, longest: 0 },
      allCompletedDates: [],
      freezeCount: 0,
      loading: true,
      fromServer: false,
      hasPlayedBefore: false,
      failed: false,
      refresh,
    };
  }

  if (!playerId) {
    const today = localToday ?? NOTHING_PLAYED;
    return {
      today,
      streak: local?.streak ?? { current: 0, longest: 0 },
      allCompletedDates: [],
      freezeCount: 0,
      loading: false,
      fromServer: false,
      hasPlayedBefore: localEver || anyPlayed(today),
      failed: false,
      refresh,
    };
  }

  const shared = entry && entry.key === entryKey(playerId, day) ? entry : null;
  const data = shared?.data ?? null;
  if (data) {
    // Server is authoritative across devices, but a score post from this
    // device may not have landed yet — keep what this device knows.
    const today = mergePlayedToday(data.today, localToday);
    return {
      ...data,
      today,
      loading: false,
      hasPlayedBefore: data.allCompletedDates.length > 0 || data.streak.longest > 0 || anyPlayed(today) || localEver,
      failed: false,
      refresh,
    };
  }

  // No server answer yet: skeleton until the first request settles; if it
  // failed, fall back to this device so the CTA never points at a finished mode.
  const today = localToday ?? NOTHING_PLAYED;
  return {
    today,
    streak: { current: 0, longest: 0 },
    allCompletedDates: [],
    freezeCount: 0,
    loading: !shared?.settled,
    fromServer: false,
    hasPlayedBefore: localEver || anyPlayed(today),
    failed: Boolean(shared?.settled && shared.failed),
    refresh,
  };
}
