import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DuelSocket } from '../types';

const { row } = vi.hoisted(() => ({ row: vi.fn() }));
vi.mock('@/backend/modules/supabase/client', () => ({
  getSupabase: () => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: row }) }) }) }),
}));
vi.mock('@/backend/utils/logger', () => ({ default: { warn: vi.fn(), info: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

import { loadDuelName } from '../displayName';

async function nameFor(answer: unknown, sent = 'Sent by client') {
  row.mockResolvedValueOnce(answer);
  const socket = { data: { userId: 'u1', displayName: sent } } as unknown as DuelSocket;
  loadDuelName(socket);
  await socket.data.nameReady;
  return socket.data.displayName;
}

describe('the name shown in a duel', () => {
  beforeEach(() => row.mockReset());

  it('is the one on the profile', async () => {
    expect(await nameFor({ data: { display_name: 'Dana', username: 'dana-1' }, error: null })).toBe('Dana');
    expect(await nameFor({ data: { display_name: null, username: 'dana-1' }, error: null })).toBe('dana-1');
  });

  it('is a neutral one when there is none, the lookup fails, or it is not fit for a class', async () => {
    expect(await nameFor({ data: null, error: null })).toBe('Anonymous');
    expect(await nameFor({ data: null, error: { message: 'down' } })).toBe('Anonymous');
    expect(await nameFor({ data: { display_name: 'fuck you', username: 'x' }, error: null })).toBe('Anonymous');
  });

  it('has a length limit', async () => {
    expect((await nameFor({ data: { display_name: 'a'.repeat(500) }, error: null })).length).toBeLessThan(60);
  });
});
