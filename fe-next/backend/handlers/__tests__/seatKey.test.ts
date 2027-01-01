/** A guest's seat goes back to the browser that holds its key. Real game state, join, save and restore. */
import { createHash } from 'crypto';
import { vi } from 'vitest';

vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: vi.fn() }) }));
vi.mock('../../modules/blockListManager', () => ({ isBlocked: vi.fn().mockResolvedValue(null) }));
vi.mock('../../modules/notificationService', () => ({ notifyPlayerJoined: vi.fn().mockResolvedValue(undefined), notifyRoomCreated: vi.fn().mockResolvedValue(undefined) }));
const { saved } = vi.hoisted(() => ({ saved: new Map<string, string>() }));
vi.mock('../../redisClient', async (original) => ({
  ...(await original<object>()),
  getGameState: vi.fn(async (code: string) => (saved.has(code) ? JSON.parse(saved.get(code)!) : null)),
  saveGameState: vi.fn(async () => true),
  deleteGameState: vi.fn(async () => true),
}));

import gsm from '../../modules/gameStateManager';
import { registerCreateGameHandler } from '../gameCreateHandler';
import { resolveJoinIdentity } from '../playerJoinIdentity';
import { createServer, openTab } from './helpers/waitingRoom';

const ROOM = 'SEAT01';
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const ana = { guestTokenHash: sha('ana'), seatKey: 'a1'.repeat(32) };
const host = { guestTokenHash: sha('host'), seatKey: 'b2'.repeat(32) };

describe('a guest seat and its key', () => {
  let server: ReturnType<typeof createServer>;
  const tabs: Array<ReturnType<typeof openTab>> = [];
  const open = (id: string) => { const tab = openTab(server.io, server.sockets, id); tabs.push(tab); return tab; };
  const room = () => gsm.getGame(ROOM)!;
  const seatOf = (id: string) => Object.keys(room().users).find((name) => room().users[name].socketId === id);

  const BEFORE = Date.UTC(2027, 0, 3, 23, 59, 59);
  const AFTER = Date.UTC(2027, 0, 4);

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: BEFORE });
    server = createServer();
    gsm.createGame(ROOM, { hostSocketId: 'host', hostUsername: 'Host', roomName: 'r', language: 'en', allowLateJoin: true } as never);
  });
  afterEach(() => {
    tabs.splice(0).forEach((tab) => tab.close());
    if (gsm.getGame(ROOM)) gsm.deleteGame(ROOM);
    saved.clear();
    vi.useRealTimers();
  });

  /** Seats both, then drops them with a score on the board. */
  const play = async () => {
    const first = open('host');
    await first.join(ROOM, 'Host', host);
    const second = open('ana');
    await second.join(ROOM, 'Ana', ana);
    room().playerScores.Ana = 42;
    for (const tab of [first, second]) tab.close();
  };

  it.each([['Ana', ana], ['Host', host]])('%s: the hash alone does not get the seat', async (name, { guestTokenHash }) => {
    await play();
    await open('other').join(ROOM, name, { guestTokenHash });
    expect(seatOf('other')).not.toBe(name);
  });

  it.each([['Ana', ana], ['Host', host]])('%s: the key gets the seat back, under another name too', async (name, proof) => {
    await play();
    await open('back').join(ROOM, 'Newname', proof);
    expect(seatOf('back')).toBe(name);
    expect(room().playerScores.Ana).toBe(42);
    expect(room().hostUsername).toBe('Host');
  });

  it('keeps only a hash of the key, and sends neither to anyone', async () => {
    const tab = open('ana');
    const wire = server.io.to(ROOM).emit as unknown as ReturnType<typeof vi.fn>;
    await tab.join(ROOM, 'Ana', ana);
    expect(room().users.Ana.seatKeyHash).toBe(sha(ana.seatKey));
    expect(JSON.stringify(room().users)).not.toContain(ana.seatKey);
    const sent = JSON.stringify([tab.all(), wire.mock.calls]);
    expect(sent).toContain('Ana');
    for (const secret of [ana.seatKey, sha(ana.seatKey), ana.guestTokenHash]) expect(sent).not.toContain(secret);
  });

  it('the guest who made the room gets the host seat back for the key only', async () => {
    const maker = open('maker');
    registerCreateGameHandler(server.io, server.sockets.get('maker')!);
    await maker.send('createGame', { gameCode: 'SEAT02', roomName: 'r', hostUsername: 'Host', language: 'en', ...host });
    const made = gsm.getGame('SEAT02')!;
    try {
      maker.close();
      await open('other').join('SEAT02', 'Host', { guestTokenHash: host.guestTokenHash });
      expect(made.users.Host.socketId).toBe('maker');
      await open('back').join('SEAT02', 'Host', host);
      expect(made).toMatchObject({ hostUsername: 'Host', hostSocketId: 'back' });
    } finally { gsm.deleteGame('SEAT02'); }
  });

  describe('a seat taken without a key', () => {
    const proof = { guestTokenHash: ana.guestTokenHash };
    const take = async (name = 'Ana') => { const tab = open('old'); await tab.join(ROOM, name, proof); return tab; };

    it('is not given out while its page is connected', async () => {
      await take();
      await open('other').join(ROOM, 'Ana', proof);
      await open('renamed').join(ROOM, 'Somebody', proof);
      expect(seatOf('old')).toBe('Ana');
      expect([seatOf('other'), seatOf('renamed')]).toEqual(['Ana 2', 'Somebody']);
    });

    it('goes back for its hash after every drop, and takes no key from whoever returns', async () => {
      (await take()).close();
      for (const [id, more] of [['old-1', {}], ['new-page', { seatKey: ana.seatKey }], ['old-2', {}]] as const) {
        const tab = open(id);
        await tab.join(ROOM, 'Ana', { ...proof, ...more });
        expect(seatOf(id)).toBe('Ana');
        expect(room().users.Ana.seatKeyHash).toBeNull();
        tab.close();
      }
    });

    it('is never given out when it is the host seat, but the same connection may ask again', async () => {
      const tab = await take('Host');
      await tab.join(ROOM, 'Host', proof);
      expect(seatOf('old')).toBe('Host');
      tab.close();
      await open('other').join(ROOM, 'Host', proof);
      expect(seatOf('other')).toBe('Host 2');
      expect(room().hostUsername).toBe('Host');
    });

    it('is not given out once the last day is over', async () => {
      (await take()).close();
      vi.setSystemTime(AFTER);
      await open('late').join(ROOM, 'Ana', proof);
      expect(seatOf('late')).toBe('Ana 2');
    });
  });

  it('the key gets the seat back after that day as well', async () => {
    await play();
    vi.setSystemTime(AFTER);
    await open('back').join(ROOM, 'Ana', ana);
    expect(seatOf('back')).toBe('Ana');
  });

  it('a removed guest stays out with a new key', async () => {
    const owner = open('host');
    await owner.join(ROOM, 'Host', host);
    await open('ana').join(ROOM, 'Ana', ana);
    await owner.send('kickPlayer', { targetUsername: 'Ana' });
    expect(Object.keys(room().users)).toEqual(['Host']);
    await expect(open('again').join(ROOM, 'Ben', { ...ana, seatKey: 'c3'.repeat(32) })).rejects.toThrow(/KICKED/);
  });

  it("a teacher's practice seat goes back to them from another device, and a guest's only for its key", async () => {
    await play();
    const practise = (verifiedUserId: string | undefined, proof: typeof ana) => resolveJoinIdentity(
      server.io, { id: 'p', data: {} } as never, room(), ROOM, { game: { teacherId: 'teacher-1' } } as never,
      { username: 'Practice', authUserId: verifiedUserId, guestTokenHash: proof.guestTokenHash, seatKeyHash: sha(proof.seatKey), verifiedUserId, wantsPracticeSeat: true, hostSeat: false, now: BEFORE },
    );
    const otherKey = { ...ana, seatKey: 'd4'.repeat(32) };
    expect((await practise('teacher-1', ana)).seatKeyHash).toBe((await practise('teacher-1', otherKey)).seatKeyHash);
    expect((await practise('teacher-1', ana)).seatKeyHash).not.toBe((await practise('teacher-2', ana)).seatKeyHash);
    expect((await practise(undefined, otherKey)).seatKeyHash).toBe(sha(otherKey.seatKey));
  });

  it('someone who watched first keeps the key when they get a seat', async () => {
    gsm.addSpectatorToGame(ROOM, 'Ana', 'ana', { guestTokenHash: ana.guestTokenHash, seatKeyHash: sha(ana.seatKey) });
    expect(gsm.upgradeSpectatorToPlayer(ROOM, 'Ana')).toBe(true);
    await open('other').join(ROOM, 'Ana', { guestTokenHash: ana.guestTokenHash });
    expect(seatOf('other')).not.toBe('Ana');
    await open('back').join(ROOM, 'Ana', ana);
    expect(seatOf('back')).toBe('Ana');
  });

  describe('a seat saved before seats had keys', () => {
    beforeEach(async () => {
      await play();
      const before = JSON.parse(JSON.stringify(room()));
      for (const user of Object.values(before.users) as Array<Record<string, unknown>>) delete user.seatKeyHash;
      saved.set(ROOM, JSON.stringify({ ...before, usersV2: before.users, users: Object.keys(before.users) }));
      gsm.deleteGame(ROOM);
      await gsm.restoreGameFromRedis(ROOM);
      expect(room().users.Ana).not.toHaveProperty('seatKeyHash');
    });

    it('goes back to an old page every time it drops', async () => {
      for (const id of ['old-1', 'old-2']) {
        const tab = open(id);
        await tab.join(ROOM, 'Ana', { guestTokenHash: ana.guestTokenHash });
        expect(seatOf(id)).toBe('Ana');
        tab.close();
      }
      expect(room().playerScores.Ana).toBe(42);
    });

    it.each([['Ana', ana], ['Host', host]])('%s: goes back to a new page once, and from then on needs the key', async (name, proof) => {
      const tab = open('back');
      await tab.join(ROOM, name, proof);
      expect(seatOf('back')).toBe(name);
      tab.close();
      await open('other').join(ROOM, name, { guestTokenHash: proof.guestTokenHash });
      expect(seatOf('other')).not.toBe(name);
    });
  });
});
