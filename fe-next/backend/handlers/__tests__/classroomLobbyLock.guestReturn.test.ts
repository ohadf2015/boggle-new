/** A guest who was in the class before the teacher locked the lobby, and lost the connection. Real lock, join and seats. */
import { createHash } from 'crypto';
import { vi } from 'vitest';

const klass = vi.hoisted(() => ({ record: null as Record<string, unknown> | null }));
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: vi.fn() }) }));
vi.mock('../../modules/blockListManager', () => ({ isBlocked: vi.fn().mockResolvedValue(null) }));
vi.mock('../../modules/notificationService', () => ({ notifyPlayerJoined: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../classroomSeatGate', async (original) => ({
  ...(await original<object>()),
  checkClassroomSeat: vi.fn(async () => ({ game: klass.record, refused: false })),
}));
vi.mock('../../modules/classroomGameManager', async (original) => ({
  ...(await original<object>()),
  getClassroomGame: vi.fn(async () => JSON.parse(JSON.stringify(klass.record))),
  withClassroomGameLock: (_code: string, run: () => Promise<unknown>) => run(),
}));
vi.mock('../../redisClient', async (original) => ({
  ...(await original<object>()),
  getRedisClient: () => ({ setex: async (_key: string, _ttl: number, json: string) => { klass.record = JSON.parse(json); } }),
  saveGameState: vi.fn(async () => true),
  deleteGameState: vi.fn(async () => true),
}));

import gsm from '../../modules/gameStateManager';
import { LOBBY_LOCK_EVENTS } from '../../modules/classroomLobbyLock';
import { registerClassroomLobbyLockHandlers } from '../classroomLobbyLockHandler';
import { freeDroppedSeat } from '../droppedSeats';
import { createServer, openTab } from './helpers/waitingRoom';

const ROOM = 'LOCK01';
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const ana = { guestTokenHash: sha('ana'), seatKey: 'a1'.repeat(32) };
const oldPage = { guestTokenHash: sha('old') };

describe('a locked class lobby', () => {
  let server: ReturnType<typeof createServer>;
  const tabs: Array<ReturnType<typeof openTab>> = [];
  const open = (id: string) => { const tab = openTab(server.io, server.sockets, id); tabs.push(tab); return tab; };

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2027, 0, 3) });
    klass.record = { gameCode: ROOM, classroomId: 'class-1', teacherId: 'teacher-1', status: 'waiting', settings: {}, players: [] };
    server = createServer();
    gsm.createGame(ROOM, { hostSocketId: 'board', hostUsername: 'Teacher', roomName: 'r', language: 'en', isClassroom: true } as never);
    gsm.addUserToGame(ROOM, 'Teacher', 'board', { isHost: true, authUserId: 'teacher-1' });
    open('board');
    for (const [name, proof] of [['Ana', ana], ['Old', oldPage]] as const) {
      const tab = open(name);
      await tab.join(ROOM, name, proof);
      tab.close();
    }
    const board = { id: 'board', data: { verifiedUserId: 'teacher-1' }, emit: vi.fn(), on: vi.fn(), handshake: { auth: {} } };
    registerClassroomLobbyLockHandlers(server.io, board as never);
    await board.on.mock.calls.find(([event]) => event === LOBBY_LOCK_EVENTS.set)![1]({ gameCode: ROOM, locked: true });
    for (const name of ['Ana', 'Old']) freeDroppedSeat(server.io, ROOM, name, 'no_connection');
    expect(Object.keys(gsm.getGame(ROOM)!.users)).toEqual(['Teacher']);
  });
  afterEach(() => {
    tabs.splice(0).forEach((tab) => tab.close());
    if (gsm.getGame(ROOM)) gsm.deleteGame(ROOM);
    vi.useRealTimers();
  });

  it('lets them back in for their key, also after their seat was given up', async () => {
    await open('back').join(ROOM, 'Ana', ana);
    expect(gsm.getGame(ROOM)!.users.Ana.socketId).toBe('back');
  });

  it('keeps out the hash alone, another key and somebody new', async () => {
    for (const proof of [{ guestTokenHash: ana.guestTokenHash }, { ...ana, seatKey: 'b2'.repeat(32) }, {}]) {
      await expect(open('other').join(ROOM, 'Ana', proof)).rejects.toThrow(/ROOM_LOCKED/);
    }
  });

  it('lets an older page back in for its hash, until that stops counting', async () => {
    await open('old-2').join(ROOM, 'Old', oldPage);
    expect(gsm.getGame(ROOM)!.users.Old.socketId).toBe('old-2');
    freeDroppedSeat(server.io, ROOM, 'Old', 'no_connection');
    vi.setSystemTime(Date.UTC(2027, 0, 4));
    await expect(open('old-3').join(ROOM, 'Old', oldPage)).rejects.toThrow(/ROOM_LOCKED/);
  });

  it('does not let a second person in for the hash while the first one is back', async () => {
    await open('old-2').join(ROOM, 'Old', oldPage);
    await expect(open('copy').join(ROOM, 'Somebody', oldPage)).rejects.toThrow(/ROOM_LOCKED/);
  });
});
