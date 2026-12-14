vi.mock('../../utils/logger', () => {
  const l = { info: vi.fn(), error: vi.fn(), debug: vi.fn(), warn: vi.fn() };
  return { __esModule: true, default: l, ...l };
});

const result = { current: { data: [] as unknown, error: null as unknown } };
vi.mock('../supabaseServer', () => ({
  __esModule: true,
  getSupabase: vi.fn(() => {
    const chain: Record<string, unknown> = {};
    for (const m of ['from', 'select', 'eq', 'in']) chain[m] = () => chain;
    chain.then = (ok: (r: unknown) => unknown) => Promise.resolve(result.current).then(ok);
    return chain;
  }),
}));

import { vi, describe, it, expect } from 'vitest';
import { isAdminRestricted } from '../socialRestrictionGate';

describe('isAdminRestricted', () => {
  it('GIVEN an active suspension THEN the send is restricted', async () => {
    result.current = { data: [{ action_type: 'suspend', expires_at: null, other_player_id: null }], error: null };
    await expect(isAdminRestricted('a', 'b', 'message')).resolves.toBe(true);
  });

  it('GIVEN no actions THEN the send goes through', async () => {
    result.current = { data: [], error: null };
    await expect(isAdminRestricted('a', 'b', 'challenge')).resolves.toBe(false);
  });

  it('GIVEN the lookup fails THEN it fails open', async () => {
    result.current = { data: null, error: { message: 'down' } };
    await expect(isAdminRestricted('a', 'b', 'friend_request')).resolves.toBe(false);
  });
});
