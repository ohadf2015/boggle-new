/** Session latch: at least one growth-eligible game completed this SPA session.
 *  Soft-sheet / mp_sheet must not fire until this is set (UR 2026-10-06 P0). */
export const POST_GAME_COMPLETED_KEY = 'lexiclash_post_game_completed';

export function markPostGameCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(POST_GAME_COMPLETED_KEY, '1');
  } catch {
    /* ignore */
  }
}

export function hasPostGameCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(POST_GAME_COMPLETED_KEY) === '1';
  } catch {
    return false;
  }
}
