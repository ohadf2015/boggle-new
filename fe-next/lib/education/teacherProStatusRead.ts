// Shared read of /api/subscription/status. Lives outside the hook so the access gate can start
// it early without importing (and being broken by tests that mock) the hook itself.

// The dashboard mounts several consumers at once (plan badge, ProGate, the
// celebration, the banner). One in-flight request serves all of them; `refresh`
// drops it so the next read is fresh.
// Share the PARSED body, never the Response: a body reads once, so every consumer after the
// first threw "body already used", fell back to FREE, and showed a paying teacher a paywall.
export type StatusBody = Record<string, unknown> & { pending_checkout?: boolean };
export type StatusRead = { kind: 'ok'; body: StatusBody } | { kind: 'signedOut' } | { kind: 'failed' };
let inflight: Promise<StatusRead> | null = null;
// A read started ahead of the consumers (see `prefetchTeacherProStatus`). The first
// non-forced read takes it and clears it, and it expires on its own, so it can never
// hand a later mount a stale entitlement.
const PREFETCH_TTL_MS = 10_000;
let prefetched: { read: Promise<StatusRead>; at: number } | null = null;

/**
 * Start the status read before anything below the access gate has mounted. The gate waits
 * on a different request first, and the ~1s status read used to begin only once the gate
 * opened; starting it here overlaps the two.
 */
export function prefetchTeacherProStatus(): void {
  if (prefetched && Date.now() - prefetched.at < PREFETCH_TTL_MS) return;
  prefetched = { read: fetchStatus(true), at: Date.now() };
}

/** `peek` leaves the early read in place: the plan gate looks first, and the page below it still gets it for free. */
export function fetchStatus(force: boolean, peek = false): Promise<StatusRead> {
  if (!force && prefetched) {
    const { read, at } = prefetched;
    if (!peek) prefetched = null;
    if (Date.now() - at < PREFETCH_TTL_MS) return read;
  }
  if (force || !inflight) {
    inflight = fetch('/api/subscription/status')
      .then(async (r): Promise<StatusRead> => {
        if (r.ok) return { kind: 'ok', body: (await r.json()) as StatusBody };
        return r.status === 401 || r.status === 403 ? { kind: 'signedOut' } : { kind: 'failed' };
      })
      .catch((): StatusRead => ({ kind: 'failed' }))
      .finally(() => {
      // Keep the settled promise only for the current tick so concurrent mounts
      // share it, but a later mount re-reads.
      setTimeout(() => { inflight = null; }, 0);
    });
  }
  return inflight;
}

