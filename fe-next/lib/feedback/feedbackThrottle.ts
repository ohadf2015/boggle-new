/**
 * feedbackThrottle — shared anti-annoyance policy for in-game feedback prompts.
 *
 * One small card asks players "how was that?" on various end-of-game surfaces
 * (multiplayer round, single-player, daily, class round). To never nag, all surfaces share
 * ONE budget:
 *   - global cooldown: at most one prompt per COOLDOWN_DAYS across every surface
 *   - min-games gate: never prompt before a player has finished MIN_GAMES games
 *     (game #1 is the worst time to ask and yields the worst signal)
 *   - per-surface session de-dupe: a given surface asks at most once per session
 *
 * State is intentionally localStorage (cooldown + games survive reloads) +
 * sessionStorage (per-surface de-dupe resets each visit). All access is guarded
 * so SSR / private-mode / quota failures degrade to "don't prompt".
 */

const COOLDOWN_DAYS = 3;
const COOLDOWN_MS = COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
const MIN_GAMES = 2;

const LS_LAST_PROMPT = 'lc_fb_last';
const LS_GAMES_SEEN = 'lc_fb_games';

function ls(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function ss(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function getSessionId(): string {
  return ss()?.getItem('lexiclash_session_id') || 'nosession';
}

/** Count this end-of-game view toward the min-games gate (idempotent-ish). */
export function noteGameSeen(): void {
  const store = ls();
  if (!store) return;
  try {
    const n = parseInt(store.getItem(LS_GAMES_SEEN) || '0', 10) || 0;
    store.setItem(LS_GAMES_SEEN, String(n + 1));
  } catch {
    /* ignore */
  }
}

export function gamesSeen(): number {
  const store = ls();
  if (!store) return 0;
  try {
    return parseInt(store.getItem(LS_GAMES_SEEN) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

function withinCooldown(): boolean {
  const store = ls();
  if (!store) return false;
  try {
    const last = parseInt(store.getItem(LS_LAST_PROMPT) || '0', 10) || 0;
    return last > 0 && Date.now() - last < COOLDOWN_MS;
  } catch {
    return false;
  }
}

/** True when the shared budget allows a prompt right now (before per-surface checks). */
export function canPromptGlobally(): boolean {
  return gamesSeen() >= MIN_GAMES && !withinCooldown();
}

/** Open the global cooldown — called whenever a prompt is answered OR dismissed. */
export function markPrompted(): void {
  const store = ls();
  if (!store) return;
  try {
    store.setItem(LS_LAST_PROMPT, String(Date.now()));
  } catch {
    /* ignore */
  }
}

function surfaceKey(surface: string, throttleKey?: string): string {
  return `lc_fb_sess_${getSessionId()}_${surface}_${throttleKey ?? ''}`;
}

export function surfaceHandledThisSession(surface: string, throttleKey?: string): boolean {
  const store = ss();
  if (!store) return false;
  try {
    return store.getItem(surfaceKey(surface, throttleKey)) === '1';
  } catch {
    return false;
  }
}

export function markSurfaceHandled(surface: string, throttleKey?: string): void {
  const store = ss();
  if (!store) return;
  try {
    store.setItem(surfaceKey(surface, throttleKey), '1');
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------------------
// First game in a mode: "was it clear how to play?" replaces the rating once
// per mode, so a confusing new mode (e.g. Word Bridge) is caught while the
// confusion is fresh. Still inside the shared budget above.

const LS_MODES_SEEN = 'lc_fb_modes';
const MAX_MODES_TRACKED = 40;

function readModes(store: Storage): string[] {
  try {
    const parsed: unknown = JSON.parse(store.getItem(LS_MODES_SEEN) || '[]');
    return Array.isArray(parsed) ? parsed.filter((m): m is string => typeof m === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Count this finished game toward its mode and say whether it was the first
 * one in that mode on this device. No storage → false (never ask blind).
 */
export function noteModeSeen(mode: string | undefined): boolean {
  const store = ls();
  if (!store || !mode) return false;
  const modes = readModes(store);
  if (modes.includes(mode)) return false;
  try {
    store.setItem(LS_MODES_SEEN, JSON.stringify([...modes, mode].slice(-MAX_MODES_TRACKED)));
  } catch {
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Teachers: their own, slower budget. Asked on Teacher Home (their own screen,
// never the projector), after a live class on at least TEACHER_MIN_DAYS
// different days, the latest within TEACHER_RECENT_DAYS, at most once per
// TEACHER_COOLDOWN_DAYS.

const DAY_MS = 24 * 60 * 60 * 1000;
const TEACHER_MIN_DAYS = 2;
const TEACHER_RECENT_DAYS = 3;
const TEACHER_COOLDOWN_DAYS = 14;
const LS_TEACHER_DAYS = 'lc_fb_t_days';
const LS_TEACHER_LAST = 'lc_fb_t_last';
const SS_TEACHER_HANDLED = 'lc_fb_t_sess';

function readTeacherDays(store: Storage): string[] {
  try {
    const parsed: unknown = JSON.parse(store.getItem(LS_TEACHER_DAYS) || '[]');
    return Array.isArray(parsed) ? parsed.filter((d): d is string => typeof d === 'string') : [];
  } catch {
    return [];
  }
}

/** A real live class round just ended on this teacher's device. */
export function noteTeacherClassDay(now: number = Date.now()): void {
  const store = ls();
  if (!store) return;
  const day = new Date(now).toISOString().slice(0, 10);
  const days = readTeacherDays(store);
  if (days.includes(day)) return;
  try {
    store.setItem(LS_TEACHER_DAYS, JSON.stringify([...days, day].slice(-10)));
  } catch {
    /* ignore */
  }
}

export function canPromptTeacher(now: number = Date.now()): boolean {
  const store = ls();
  if (!store) return false;
  if (ss()?.getItem(SS_TEACHER_HANDLED) === '1') return false;
  const days = readTeacherDays(store);
  if (days.length < TEACHER_MIN_DAYS) return false;
  const latest = Date.parse(`${days[days.length - 1]}T23:59:59Z`);
  if (!Number.isFinite(latest) || now - latest > TEACHER_RECENT_DAYS * DAY_MS) return false;
  const last = parseInt(store.getItem(LS_TEACHER_LAST) || '0', 10) || 0;
  return !(last > 0 && now - last < TEACHER_COOLDOWN_DAYS * DAY_MS);
}

/** Answered or dismissed: open the teacher cooldown. */
export function markTeacherPrompted(now: number = Date.now()): void {
  const store = ls();
  if (!store) return;
  try {
    store.setItem(LS_TEACHER_LAST, String(now));
    ss()?.setItem(SS_TEACHER_HANDLED, '1');
  } catch {
    /* ignore */
  }
}
