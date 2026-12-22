import { redialSocket, type RedialSocket } from './redialSocket';

// socket.io retries a dropped connection by itself, but never one that a server middleware
// refused: the page sat on "Connection lost. Please refresh." until the player reloaded, and
// each reload used up more of the shared limit. The server says when to come back.

/** Tries before the page falls back to the "please refresh" message. */
export const MAX_REFUSED_RETRIES = 10;
const MIN_WAIT_MS = 1_000;
const MAX_WAIT_MS = 60_000;
/** A refused class must not come back in the same instant. */
export const REFUSED_RETRY_JITTER_MS = 5_000;

/** The wait the server asked for, or null when this refusal is not one to retry. */
export function refusedRetryAfterMs(error: unknown): number | null {
  const wait = (error as { data?: { retryAfterMs?: unknown } } | null | undefined)?.data?.retryAfterMs;
  return typeof wait === 'number' && Number.isFinite(wait) && wait >= 0 ? wait : null;
}

export function refusedRetryDelay(retryAfterMs: number, rng: () => number = Math.random): number {
  const wait = Math.min(MAX_WAIT_MS, Math.max(MIN_WAIT_MS, retryAfterMs));
  return Math.round(wait + rng() * REFUSED_RETRY_JITTER_MS);
}

type RefusableSocket = RedialSocket & {
  on: (event: string, fn: (arg?: unknown) => void) => unknown;
  off: (event: string, fn: (arg?: unknown) => void) => unknown;
};

export interface RefusedRetry {
  /** True while a redial is booked, so the UI can say "reconnecting" instead of "refresh". */
  isWaiting: () => boolean;
  stop: () => void;
}

/** Redial `socket` after each refusal that names a wait. Attach before the first connect. */
export function retryRefusedSocket(socket: RefusableSocket, rng: () => number = Math.random): RefusedRetry {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let tries = 0;
  const cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  const onRefused = (error?: unknown) => {
    const wait = refusedRetryAfterMs(error);
    if (wait === null || tries >= MAX_REFUSED_RETRIES) return;
    tries++;
    cancel();
    timer = setTimeout(() => {
      timer = null;
      redialSocket(socket);
    }, refusedRetryDelay(wait, rng));
  };
  const onConnect = () => {
    tries = 0;
    cancel();
  };
  socket.on('connect_error', onRefused);
  socket.on('connect', onConnect);
  return {
    isWaiting: () => timer !== null,
    stop: () => {
      cancel();
      socket.off('connect_error', onRefused);
      socket.off('connect', onConnect);
    },
  };
}
