/**
 * The home poster hands the player to the daily world: it leaves a note with
 * the day's costume and colour, and the world plays its landing once for a
 * fresh note. A stale or missing note means a plain arrival.
 */
export interface WorldArrival {
  /** Mascot sprite the poster showed. */
  art: string;
  /** Poster colour token class. */
  bg: string;
  at: number;
}

const KEY = 'lexiclash:world-arrival';

/**
 * Every way from home into the daily goes here. `from=home` is read by the /daily page on the
 * server, so the hub never hands a home visitor straight to the wheel, whatever this device's storage says.
 */
export function dailyHubFromHome(lang: string): string {
  return `/${lang}/daily?from=home`;
}
export const ARRIVAL_FRESH_MS = 8000;
const BG = /^bg-neo-[a-z-]+$/;

export function leaveForWorld(note: Omit<WorldArrival, 'at'>, now = Date.now()): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...note, at: now }));
  } catch {
    /* storage blocked: the world opens without the landing */
  }
}

/** A note is waiting: the player launched from the home poster and is owed the world, not a shortcut past it. */
export function hasWorldArrival(): boolean {
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

/** Reads the note once; a second read (a reload, a back navigation) gets nothing. */
export function takeWorldArrival(now = Date.now()): WorldArrival | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    const note = JSON.parse(raw) as Partial<WorldArrival>;
    if (typeof note.art !== 'string' || typeof note.bg !== 'string' || typeof note.at !== 'number') return null;
    if (!/^\/(mascot|holidays)\/[\w/-]+\.webp$/.test(note.art) || !BG.test(note.bg)) return null;
    return now - note.at <= ARRIVAL_FRESH_MS ? (note as WorldArrival) : null;
  } catch {
    return null;
  }
}

const WIPE_MAX_MS = 4000;
let wipeTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Home and the daily hub sit under different layouts, so the page is empty for a moment between them.
 * The poster colour is held on <body>, outside both, until the world drops it (or a few seconds pass).
 */
export function holdWipe(bg: string): void {
  if (!BG.test(bg) || document.querySelector('[data-world-wipe]')) return;
  const el = document.createElement('div');
  el.setAttribute('data-world-wipe', '');
  el.setAttribute('aria-hidden', 'true');
  el.className = `pointer-events-none fixed inset-0 z-[70] ${bg}`;
  document.body.appendChild(el);
  wipeTimer = setTimeout(dropWipe, WIPE_MAX_MS);
}

export function dropWipe(): void {
  clearTimeout(wipeTimer);
  document.querySelector('[data-world-wipe]')?.remove();
}

