/** Failed tries in a row (about 30s on a phone, a minute on desktop) before it counts as an outage. */
export const OUTAGE_AFTER_FAILURES = 6;

type WatchableSocket = {
  on: (event: string, fn: (arg?: unknown) => void) => unknown;
  off: (event: string, fn: (arg?: unknown) => void) => unknown;
};

// The same lost connection has a different name per transport.
const LOST_CONNECTION = /^(websocket error|xhr poll error|xhr post error|timeout)$/i;

/** The network dropped this try and socket.io makes another one; the server did not refuse it. */
export function isLostConnection(error: unknown): boolean {
  return error instanceof Error && LOST_CONNECTION.test(error.message);
}

/**
 * Single lost connections are ignored, so this is what tells us the game server is down.
 * Reports once per outage; a phone that says it is offline is not our outage.
 */
export function watchSocketOutage(
  socket: WatchableSocket,
  report: (lastError: string) => void,
): () => void {
  let failures = 0;
  const onConnectError = (error?: unknown) => {
    if (!isLostConnection(error)) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    failures++;
    if (failures === OUTAGE_AFTER_FAILURES) report((error as Error).message);
  };
  const onConnect = () => {
    failures = 0;
  };
  socket.on('connect_error', onConnectError);
  socket.on('connect', onConnect);
  return () => {
    socket.off('connect_error', onConnectError);
    socket.off('connect', onConnect);
  };
}
