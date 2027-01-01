import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ME, THEM, argOf, fakeDb } from '../../estate/__tests__/fakeDb';

const h = vi.hoisted(() => ({ db: null as unknown, wreck: vi.fn(), pass: vi.fn() }));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: '11111111-1111-4111-8111-111111111111' }) }));
vi.mock('@/lib/email', () => ({ getSupabaseAdmin: () => h.db }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/backend/modules/pushNotificationTriggers', () => ({ notifyWordTowerWreck: h.wreck, notifyWordTowerPass: h.pass }));

import { POST } from '../route';

const send = async (tables: Record<string, unknown[]> = {}, displayName = 'Me Myself') => {
  const data: Record<string, unknown[]> = {
    word_tower_progress: [{ player_id: ME, best_height_m: 90 }, { player_id: THEM, best_height_m: 10 }],
    profiles: [{ id: ME, display_name: displayName, username: null }, { id: THEM, display_name: 'Them', username: null }],
    ...tables,
  };
  const db = fakeDb(Object.fromEntries(Object.entries(data).map(([t, rows]) => [t, () => ({ data: rows, error: null })])));
  h.db = db.client;
  const res = await POST(
    new NextRequest('http://t/api/word-tower/wreck', { method: 'POST', body: JSON.stringify({ targetPlayerId: THEM }) }),
  );
  const insert = db.calls.find((c) => c.table === 'word_tower_pending_wrecks');
  return { status: res.status, saved: insert && (argOf(insert.ops, 'insert') as { attacker_name: string }) };
};

beforeEach(() => vi.clearAllMocks());

describe('POST /api/word-tower/wreck', () => {
  it('names the sender to an open player', async () => {
    const { status, saved } = await send();
    expect(status).toBe(200);
    expect(saved?.attacker_name).toBe('Me Myself');
    expect(h.wreck).toHaveBeenCalledWith(THEM, 'Me Myself', expect.any(Number), ME);
    expect(h.pass).toHaveBeenCalled();
  });

  it('still notifies for a player who kept the generated name', async () => {
    await send({}, 'Player_ab12');
    expect(h.wreck).toHaveBeenCalledWith(THEM, 'Player_ab12', expect.any(Number), ME);
  });

  it('does not pass on a profane name', async () => {
    await send({}, 'fuck');
    expect(h.wreck).toHaveBeenCalledWith(THEM, 'Rival', expect.any(Number), ME);
  });

  it('lands without a name or a push on a class member', async () => {
    const { status, saved } = await send({ classroom_memberships: [{ student_id: THEM }] });
    expect(status).toBe(200);
    expect(saved?.attacker_name).toBe('Rival');
    expect(h.wreck).not.toHaveBeenCalled();
    expect(h.pass).not.toHaveBeenCalled();
  });

  it('is refused across a block', async () => {
    const { status, saved } = await send({ friends: [{ user_id: THEM }] });
    expect(status).toBe(400);
    expect(saved).toBeUndefined();
  });
});
