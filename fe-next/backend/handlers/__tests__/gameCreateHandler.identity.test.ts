import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server, Socket } from 'socket.io';

vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../../modules/notificationService', () => ({ notifyRoomCreated: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../dictionary', () => ({ ensureLanguageLoaded: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../redisClient', async (original) => ({ ...(await original<object>()), saveGameState: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../middleware/rateLimiterRedis', () => ({ checkSocketRateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
const { select, getUser, getClassroomGame } = vi.hoisted(() => ({ select: vi.fn(), getUser: vi.fn(), getClassroomGame: vi.fn() }));
const client = vi.hoisted(() => ({ getSupabase: () => ({ from: () => ({ select }), auth: { getUser } }) }));
vi.mock('../../modules/supabase', async (original) => ({ ...(await original<object>()), ...client }));
vi.mock('../../modules/supabase/client', async (original) => ({ ...(await original<object>()), ...client }));
vi.mock('../../modules/classroomGameManager', async (original) => ({ ...(await original<object>()), getClassroomGame }));

import { registerCreateGameHandler } from '../gameCreateHandler';
import { __resetBlockListForTest } from '../../modules/blockListManager';
import { deleteGame, getGame } from '../../modules/gameStateManager';

const ROOM = 'BLK123';
const ANA = '11111111-1111-4111-8111-111111111111';
const BEN = '22222222-2222-4222-8222-222222222222';

let sockets: Map<string, unknown>;
function open(id: string, data: Record<string, unknown> = {}) {
  let handler: (payload: unknown) => Promise<void> = async () => {};
  const emit = vi.fn();
  const socket = {
    id, data, connected: true, rooms: new Set(), handshake: { address: '203.0.113.9', headers: {}, auth: {} },
    on: (_event: string, fn: typeof handler) => { handler = fn; },
    emit, join: vi.fn(), leave: vi.fn(), disconnect: vi.fn(),
  };
  sockets.set(id, socket);
  const io = { sockets: { sockets }, to: () => ({ emit: vi.fn() }), emit: vi.fn() };
  registerCreateGameHandler(io as unknown as Server, socket as unknown as Socket);
  return {
    socket,
    async create(payload: Record<string, unknown> = {}) {
      await handler({ gameCode: ROOM, roomName: 'Room', hostUsername: 'Host', ...payload });
      return emit.mock.calls.filter(([event]) => event === 'error').map(([, error]) => error);
    },
  };
}
const owner = () => getGame(ROOM)?.users.Host?.authUserId;

beforeEach(() => {
  sockets = new Map();
  for (const code of [ROOM, 'ANA123']) deleteGame(code);
  __resetBlockListForTest();
  select.mockReset().mockResolvedValue({ data: [], error: null });
  getUser.mockReset().mockImplementation(async (token: string) => (token === 'ana-token' ? { data: { user: { id: ANA } }, error: null } : { data: { user: null }, error: new Error('expired') }));
  getClassroomGame.mockReset().mockResolvedValue(null);
});

describe('a new room belongs to the account the server verified', () => {
  it('leaves the room and connection of an account that is only named', async () => {
    const ana = open('ana', { verifiedUserId: ANA });
    await ana.create({ gameCode: 'ANA123' });
    expect(await open('ben', { verifiedUserId: BEN }).create({ authUserId: ANA })).toEqual([]);
    expect(owner()).toBe(BEN);
    expect(getGame('ANA123')).toBeTruthy();
    expect(ana.socket.disconnect).not.toHaveBeenCalled();
  });

  it.each([
    ['sign-in was confirmed after the connection opened', {}, { authToken: 'ana-token' }],
    ['the connection opened with an expired token', { verifiedUserId: null, authUnverified: true }, { authToken: 'ana-token' }],
    ['an older page names the account and sends no token', { verifiedUserId: ANA }, { authUserId: ANA }],
    ['the page has not loaded the account yet', { verifiedUserId: ANA }, {}],
  ])('counts for the host when %s', async (_, data, payload) => {
    expect(await open('ana', data).create(payload)).toEqual([]);
    expect(owner()).toBe(ANA);
  });

  it('counts for the person who is signed in now, or for nobody after a sign-out', async () => {
    await open('tab', { verifiedUserId: BEN }).create({ authToken: 'ana-token' });
    expect(owner()).toBe(ANA);
    deleteGame(ROOM);
    await open('tab', { verifiedUserId: BEN }).create({ signedOut: true });
    expect(owner()).toBeNull();
  });

  it('opens as a guest room when the token cannot be verified', async () => {
    expect(await open('ana').create({ authUserId: ANA, authToken: 'expired' })).toEqual([]);
    expect(getGame(ROOM)?.users.Host).toBeTruthy();
    expect(owner()).toBeNull();
  });

  it('lets a teacher open the class when sign-in was confirmed late', async () => {
    getClassroomGame.mockResolvedValue({ gameCode: ROOM, teacherId: ANA, classroomId: 'c1', language: 'en', status: 'waiting' });
    expect(await open('ana').create({ authToken: 'ana-token', isClassroom: true })).toEqual([]);
    expect(owner()).toBe(ANA);
  });
});

describe('creating a room checks the block list', () => {
  const block = (block_type: string, value: string) => select.mockResolvedValue({ data: [{ block_type, value, reason: 'private note', expires_at: null }], error: null });

  it('refuses a blocked guest without passing on the moderator note', async () => {
    block('guest_session', 'blocked');
    const errors = await open('x').create({ guestSessionId: 'blocked' });
    expect(errors).toMatchObject([{ code: 'PLAYER_BLOCKED' }]);
    expect(JSON.stringify(errors)).not.toContain('private note');
    expect(getGame(ROOM)).toBeFalsy();
  });

  it('goes by the verified account', async () => {
    block('auth_user', ANA);
    expect(await open('ana').create({ authToken: 'ana-token' })).toMatchObject([{ code: 'PLAYER_BLOCKED' }]);
    expect(await open('ben').create({ authUserId: ANA })).toEqual([]);
  });

  it('opens the room for a normal guest', async () => {
    block('guest_session', 'blocked');
    expect(await open('x').create({ guestSessionId: 'normal' })).toEqual([]);
    expect(getGame(ROOM)?.users.Host).toBeTruthy();
  });

  it.each([
    ['is missing', () => Promise.resolve({ data: null, error: { message: 'relation does not exist' } })],
    ['cannot be reached', () => Promise.reject(new Error('fetch failed'))],
    ['never answers', () => new Promise(() => {})],
  ])('opens the room when the block list %s', async (_, answer) => {
    select.mockImplementation(answer);
    expect(await open('x').create({ guestSessionId: 'normal' })).toEqual([]);
    expect(getGame(ROOM)?.users.Host).toBeTruthy();
  });
});
