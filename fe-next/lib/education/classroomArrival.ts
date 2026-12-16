/**
 * Visitors who open LexiClash from a Google Classroom post (a teacher shared a
 * game link) but land on the game side, not the class product. Decided once,
 * on the landing page of the tab session, so later in-app navigation keeps the
 * answer. Pure helpers plus storage keys; the sheet reads these.
 */
import { surfaceOf } from '@/lib/navigation/eduSections';

export const ARRIVAL_SESSION_KEY = 'lc_gc_arrival';
export const PROMO_SESSION_KEY = 'lc_gc_promo_session';
export const PROMO_SHOWS_KEY = 'lc_gc_promo_shows';
export const PROMO_CONVERTED_KEY = 'lc_gc_promo_converted';
/** A class comes back every lesson; three asks is plenty for the same browser. */
export const PROMO_MAX_SHOWS = 3;

const CLASSROOM_HOST = 'classroom.google.com';
const CLASSROOM_UTM_SOURCES: ReadonlySet<string> = new Set([
  'google_classroom',
  'google-classroom',
  'googleclassroom',
  'classroom',
]);

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function read(store: Store | null, key: string): string | null {
  try {
    return store ? store.getItem(key) : null;
  } catch {
    return null;
  }
}

function write(store: Store | null, key: string, value: string): void {
  try {
    store?.setItem(key, value);
  } catch {
    // Private mode / quota: the promo simply behaves as unseen.
  }
}

export function isClassroomReferral(referrer: string, search: string): boolean {
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.toLowerCase();
      if (host === CLASSROOM_HOST || host.endsWith(`.${CLASSROOM_HOST}`)) return true;
    } catch {
      // Not a URL: fall through to the UTM check.
    }
  }
  const source = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase();
  return !!source && CLASSROOM_UTM_SOURCES.has(source);
}

export interface ArrivalEnv {
  referrer: string;
  search: string;
  pathname: string;
  session: Store | null;
}

/**
 * True when this tab session began on a game page reached from Google Classroom.
 * The first call decides and stores the answer; later calls read it.
 */
export function resolveClassroomArrival(env: ArrivalEnv): boolean {
  const stored = read(env.session, ARRIVAL_SESSION_KEY);
  if (stored === '1') return true;
  if (stored === '0') return false;
  const arrived = isClassroomReferral(env.referrer, env.search) && surfaceOf(env.pathname) === 'game';
  write(env.session, ARRIVAL_SESSION_KEY, arrived ? '1' : '0');
  return arrived;
}

export interface PromoGateInput {
  arrived: boolean;
  pathname: string | null | undefined;
  isTeacher: boolean;
  quietZone: boolean;
  modalOpen: boolean;
  /** The cookie bar is on screen (it asks late: after a game, a second page or 30s). */
  cookieBarOpen: boolean;
  shownThisSession: boolean;
  totalShows: number;
  converted: boolean;
}

/** Once per visit, game side only, never over a game, a lobby, a modal or the cookie bar. */
export function shouldOpenClassroomPromo(i: PromoGateInput): boolean {
  if (!i.arrived || i.isTeacher || i.converted) return false;
  if (surfaceOf(i.pathname) !== 'game') return false;
  if (i.quietZone || i.modalOpen || i.cookieBarOpen) return false;
  if (i.shownThisSession) return false;
  return i.totalShows < PROMO_MAX_SHOWS;
}

export function readPromoHistory(session: Store | null, local: Store | null) {
  const shows = Number.parseInt(read(local, PROMO_SHOWS_KEY) ?? '0', 10);
  return {
    shownThisSession: read(session, PROMO_SESSION_KEY) === '1',
    totalShows: Number.isFinite(shows) && shows > 0 ? shows : 0,
    converted: read(local, PROMO_CONVERTED_KEY) === '1',
  };
}

/** Records a show; returns the new lifetime count. */
export function recordPromoShown(session: Store | null, local: Store | null): number {
  const next = readPromoHistory(session, local).totalShows + 1;
  write(session, PROMO_SESSION_KEY, '1');
  write(local, PROMO_SHOWS_KEY, String(next));
  return next;
}

export function recordPromoConverted(local: Store | null): void {
  write(local, PROMO_CONVERTED_KEY, '1');
}

export function browserStores(): { session: Store | null; local: Store | null } {
  if (typeof window === 'undefined') return { session: null, local: null };
  try {
    return { session: window.sessionStorage, local: window.localStorage };
  } catch {
    return { session: null, local: null };
  }
}
