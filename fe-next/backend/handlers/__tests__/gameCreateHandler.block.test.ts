import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server, Socket } from 'socket.io';

vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../../modules/notificationService', () => ({ notifyRoomCreated: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../dictionary', () => ({ ensureLanguageLoaded: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../redisClient', async (original) => ({ ...(await original<object>()), saveGameState: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../middleware/rateLimiterRedis', () => ({ checkSocketRateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
const { select } = vi.hoisted(() => ({ select: vi.fn() }));
vi.mock('../../modules/supabase', async (original) => ({ ...(await original<object>()), getSupabase: () => ({ from: () => ({ select }) }) }));

import { registerCreateGameHandler } from '../gameCreateHandler';
import { __resetBlockListForTest } from '../../modules/blockListManager';
import { deleteGame, getGame } from '../../modules/gameStateManager';

const ROOM = 'BLK123';

async function create(guestSessionId: string) {
  let handler: (data: unknown) => Promise<void> = async () => {};
  const emit = vi.fn();
  const socket = {
    id: 'host', data: {}, rooms: new Set(), handshake: { address: '203.0.113.9', headers: {}, auth: {} },
    on: (_event: string, fn: typeof handler) => { handler = fn; },
    emit, join: vi.fn(), leave: vi.fn(),
  };
  const io = { sockets: { sockets: new Map([['host', socket]]) }, to: () => ({ emit: vi.fn() }), emit: vi.fn() };
  registerCreateGameHandler(io as unknown as Server, socket as unknown as Socket);
  await handler({ gameCode: ROOM, roomName: 'Room', hostUsername: 'Host', guestSessionId });
  return emit.mock.calls.filter(([event]) => event === 'error').map(([, data]) => data.code);
}

describe('creating a room checks the block list', () => {
  beforeEach(() => {
    deleteGame(ROOM);
    __resetBlockListForTest();
    select.mockReset().mockResolvedValue({ data: [{ block_type: 'guest_session', value: 'blocked', reason: null, expires_at: null }], error: null });
  });

  it('refuses a blocked guest', async () => {
    expect(await create('blocked')).toEqual(['PLAYER_BLOCKED']);
    expect(getGame(ROOM)).toBeFalsy();
  });

  it('opens the room for a normal guest', async () => {
    expect(await create('normal')).toEqual([]);
    expect(getGame(ROOM)?.users.Host).toBeTruthy();
  });

  it.each([
    ['is missing', () => Promise.resolve({ data: null, error: { message: 'relation does not exist' } })],
    ['cannot be reached', () => Promise.reject(new Error('fetch failed'))],
    ['never answers', () => new Promise(() => {})],
  ])('opens the room when the block list %s', async (_, answer) => {
    select.mockImplementation(answer);
    expect(await create('normal')).toEqual([]);
    expect(getGame(ROOM)?.users.Host).toBeTruthy();
  });
});
