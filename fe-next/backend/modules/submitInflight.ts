/**
 * Words a socket has sent that the server is still processing. submitWord is
 * async (rate limit, dictionary, Redis), while a Blast board resync answers at
 * once — so a resync could snapshot the board BEFORE an earlier word's cascade
 * and the client would apply a board that "un-pops" that word. A resync waits
 * here until every word received before it has settled (or a short cap passes).
 */

const inflight = new Map<string, number>();
const waiters = new Map<string, Array<() => void>>();

export const SUBMITS_SETTLE_CAP_MS = 2000;

export function beginSubmit(socketId: string): void {
  inflight.set(socketId, (inflight.get(socketId) ?? 0) + 1);
}

export function endSubmit(socketId: string): void {
  const left = (inflight.get(socketId) ?? 0) - 1;
  if (left > 0) {
    inflight.set(socketId, left);
    return;
  }
  inflight.delete(socketId);
  const done = waiters.get(socketId);
  waiters.delete(socketId);
  done?.forEach((fn) => fn());
}

export function submitsInFlight(socketId: string): number {
  return inflight.get(socketId) ?? 0;
}

/** Resolves once no submit is in flight for the socket, or after `capMs`. */
export function whenSubmitsSettled(socketId: string, capMs = SUBMITS_SETTLE_CAP_MS): Promise<void> {
  if (!inflight.has(socketId)) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const list = waiters.get(socketId);
      if (list) {
        const rest = list.filter((fn) => fn !== finish);
        if (rest.length) waiters.set(socketId, rest);
        else waiters.delete(socketId);
      }
      resolve();
    };
    const timer = setTimeout(finish, capMs);
    const list = waiters.get(socketId) ?? [];
    list.push(finish);
    waiters.set(socketId, list);
  });
}

/** Socket gone: release anyone waiting on it. */
export function forgetSubmits(socketId: string): void {
  inflight.delete(socketId);
  const done = waiters.get(socketId);
  waiters.delete(socketId);
  done?.forEach((fn) => fn());
}
