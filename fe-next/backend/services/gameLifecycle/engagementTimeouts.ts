import logger from '../../utils/logger';

// Track pending engagement timeouts per game so they can be cleared on game cleanup
const pendingEngagementTimeouts = new Map<string, ReturnType<typeof setTimeout>[]>();

/**
 * Schedule a delayed callback tracked per game. The handle removes itself when
 * it fires (and drops the game key once empty) so fired timeouts — whose
 * closures hold sockets and per-player results — are not retained across rounds
 * in rooms that live on via "play again".
 */
export function scheduleEngagementTimeout(
  gameCode: string,
  fn: () => void | Promise<void>,
  delayMs: number,
): void {
  const handle: ReturnType<typeof setTimeout> = setTimeout(() => {
    const list = pendingEngagementTimeouts.get(gameCode);
    if (list) {
      const i = list.indexOf(handle);
      if (i !== -1) list.splice(i, 1);
      if (list.length === 0) pendingEngagementTimeouts.delete(gameCode);
    }
    void fn();
  }, delayMs);
  const list = pendingEngagementTimeouts.get(gameCode) || [];
  list.push(handle);
  pendingEngagementTimeouts.set(gameCode, list);
}

/** Number of engagement timeouts still pending for a game (test/diagnostics). */
export function getPendingEngagementTimeoutCount(gameCode: string): number {
  return pendingEngagementTimeouts.get(gameCode)?.length ?? 0;
}

/**
 * Clear all pending engagement timeouts for a game.
 * Should be called when a game is deleted/cleaned up to prevent
 * orphaned Supabase queries from dead sockets.
 */
export function clearEngagementTimeouts(gameCode: string): void {
  const timeouts = pendingEngagementTimeouts.get(gameCode);
  if (timeouts) {
    for (const t of timeouts) clearTimeout(t);
    pendingEngagementTimeouts.delete(gameCode);
    logger.debug('ENGAGEMENT', `Cleared ${timeouts.length} pending engagement timeout(s) for game ${gameCode}`);
  }
}
