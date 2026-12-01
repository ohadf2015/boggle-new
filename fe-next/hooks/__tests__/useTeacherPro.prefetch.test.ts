// @vitest-environment happy-dom
/**
 * The gate above the dashboard waits for the access request (~200ms) before it mounts the
 * consumers of `useTeacherPro`, so the ~1s status read used to START only after that wait.
 * Prefetching it while the gate resolves overlaps the two reads; the consumer that mounts
 * next must reuse that read instead of issuing its own.
 */
import { renderHook, waitFor } from '@testing-library/react';
import { useTeacherPro } from '../useTeacherPro';
import { prefetchTeacherProStatus } from '@/lib/education/teacherProStatusRead';

describe('useTeacherPro — prefetch', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('GIVEN the status was prefetched WHEN the hook mounts THEN it reuses that read (one request)', async () => {
    global.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ has_pro: true, source: 'polar' }), { status: 200 }),
    ) as unknown as typeof fetch;

    prefetchTeacherProStatus();
    // The gate opens a few ticks later, after the prefetch has settled.
    await new Promise((r) => setTimeout(r, 20));

    const h = renderHook(() => useTeacherPro());
    await waitFor(() => expect(h.result.current.loading).toBe(false));
    expect(h.result.current.hasPro).toBe(true);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('GIVEN a prefetch was already used WHEN another consumer mounts later THEN it re-reads (no stale entitlement)', async () => {
    global.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ has_pro: false }), { status: 200 }),
    ) as unknown as typeof fetch;

    prefetchTeacherProStatus();
    await new Promise((r) => setTimeout(r, 20));
    const first = renderHook(() => useTeacherPro());
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    await new Promise((r) => setTimeout(r, 20));

    const second = renderHook(() => useTeacherPro());
    await waitFor(() => expect(second.result.current.loading).toBe(false));
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
