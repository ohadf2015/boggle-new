import { beforeEach, describe, expect, it, vi } from 'vitest';

const { rpc, del, capture } = vi.hoisted(() => ({ rpc: vi.fn(), del: vi.fn(), capture: vi.fn() }));
vi.mock('../supabaseServer', () => ({ getSupabase: () => ({ rpc }) }));
vi.mock('@/lib/account/deleteAccountImpact', () => ({ deleteUserWithRetry: (_admin: unknown, id: string) => del(id) }));
vi.mock('@/utils/sentry', () => ({ captureBackgroundError: capture }));

import { runIdleGuestCleanup } from '../idleGuestCleanup';

const guests = (n: number) => Array.from({ length: n }, (_, i) => ({ user_id: `g${i}` }));

beforeEach(() => {
  vi.clearAllMocks();
  del.mockResolvedValue({ ok: true });
});

describe('runIdleGuestCleanup', () => {
  it('deletes every listed guest and nobody else', async () => {
    rpc.mockResolvedValue({ data: guests(12), error: null });
    expect(await runIdleGuestCleanup()).toEqual({ found: 12, deleted: 12 });
    expect(del.mock.calls.map((c) => c[0])).toEqual(guests(12).map((g) => g.user_id));
    expect(capture).not.toHaveBeenCalled();
  });

  it('is quiet when there is nobody to delete', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    expect(await runIdleGuestCleanup()).toEqual({ found: 0, deleted: 0 });
    expect(del).not.toHaveBeenCalled();
  });

  it('carries on past a failed delete, then reports it', async () => {
    rpc.mockResolvedValue({ data: guests(7), error: null });
    del.mockImplementation(async (id: string) => (id === 'g1' ? { ok: false, error: { message: 'blocked' } } : { ok: true }));
    await expect(runIdleGuestCleanup()).rejects.toThrow('1 of 7 idle guests not deleted: blocked');
    expect(del).toHaveBeenCalledTimes(7);
    expect(capture).toHaveBeenCalledTimes(1);
  });

  it('reports an unreadable list instead of treating it as empty', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    await expect(runIdleGuestCleanup()).rejects.toThrow('boom');
    expect(del).not.toHaveBeenCalled();
    expect(capture).toHaveBeenCalledTimes(1);
  });
});
