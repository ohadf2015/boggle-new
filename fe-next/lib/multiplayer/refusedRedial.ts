// socket.io stops for good when the server answers a dial with a refusal (it only retries lost
// transports), so a refused player stayed offline until a reload. These waits are random so a
// refused class does not come back as one wave, and add up to more than the server's one-minute window.
const WAITS_MS: Array<[base: number, jitter: number]> = [[2000, 6000], [5000, 10_000], [10_000, 15_000], [15_000, 30_000]];
export const MAX_REFUSED_REDIALS = 10;
const STABLE_MS = 10_000;

/** Wait before retry number `attempt` (0-based), or null once the budget is spent. */
export function refusedRedialDelay(attempt: number, rng: () => number = Math.random): number | null {
  if (attempt >= MAX_REFUSED_REDIALS) return null;
  const [base, jitter] = WAITS_MS[Math.min(attempt, WAITS_MS.length - 1)];
  return Math.round(base + rng() * jitter);
}

export interface RefusedRedial {
  /** Plans the next dial. False when the budget is spent. */
  schedule: () => boolean;
  connected: () => void;
  /** The server closed this socket: dial at once, unless it had only just let us in. */
  dropped: () => boolean;
  /** Drops the pending dial and starts the budget over. */
  reset: () => void;
}

export function createRefusedRedial(dial: () => void): RefusedRedial {
  let attempts = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let connectedAt: number | null = null;

  const cancel = () => { if (timer) clearTimeout(timer); timer = null; };
  const reset = () => { cancel(); attempts = 0; };
  const schedule = () => {
    const delay = refusedRedialDelay(attempts);
    if (delay === null) return false;
    attempts++;
    cancel();
    timer = setTimeout(() => { timer = null; dial(); }, delay);
    return true;
  };

  return {
    schedule,
    reset,
    connected: () => { cancel(); connectedAt = Date.now(); },
    dropped: () => {
      if (connectedAt !== null && Date.now() - connectedAt < STABLE_MS) return schedule();
      reset();
      dial();
      return true;
    },
  };
}
