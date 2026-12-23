const KEY = 'lexiclash_ranked_room';

/** Matchmaking tells only the page that made the match; kept through a reload of that tab. */
export function rememberRankedRoom(code: string): void {
  try { sessionStorage.setItem(KEY, code); } catch { /* storage blocked */ }
}

export function isRankedRoom(code: string | undefined): boolean {
  if (typeof window === 'undefined' || !code) return false;
  try { return sessionStorage.getItem(KEY) === code; } catch { return false; }
}
