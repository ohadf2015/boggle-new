/**
 * What happens to a seat and a room when connections drop. Real game state and handlers,
 * real save and restore; only the wire and the Redis client are faked.
 */
import { createHash } from 'crypto';
import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { vi } from 'vitest';

vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: vi.fn() }) }));
vi.mock('../../modules/blockListManager', () => ({ isBlocked: vi.fn().mockResolvedValue(null) }));
vi.mock('../../modules/notificationService', () => ({ notifyPlayerJoined: vi.fn().mockResolvedValue(undefined), notifyRoomCreated: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../utils/consts', async (original) => ({ ...(await original<object>()), MAX_PLAYERS_PER_ROOM: 3 }));
const db = vi.hoisted(() => ({ classRoom: null as Record<string, unknown> | null }));
vi.mock('../../modules/supabase/client', async (original) => {
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: db.classRoom, error: null }) };
  return { ...(await original<object>()), getSupabase: () => (db.classRoom ? { from: () => query } : null) };
});
const { saved } = vi.hoisted(() => ({ saved: new Map<string, string>() }));
vi.mock('../../redisClient', async (original) => ({
  ...(await original<object>()),
  getGameState: vi.fn(async (code: string) => (saved.has(code) ? JSON.parse(saved.get(code)!) : null)),
  saveGameState: vi.fn(async () => true),
  deleteGameState: vi.fn(async () => true),
  getAllGameCodes: vi.fn(async () => [...saved.keys()]),
}));

import gsm from '../../modules/gameStateManager';
import { isBlocked } from '../../modules/blockListManager';
import { registerCreateGameHandler } from '../gameCreateHandler';
import { registerStartGameHandler } from '../gameStartHandler';
import { tryAcquireGameStart, releaseGameStart } from '../gameStartMutex';
import { registerBotHandlers } from '../botHandler';
import { restoreLiveRoomFromDb } from '../../modules/classroomLiveRoomPersistence';
import { renamePlayerInGame } from '../../modules/playerRename';
import { startConnectionHealthCheck, stopConnectionHealthCheck } from '../presenceHandler';
import { setupCleanupTimers, clearCleanupTimers } from '../../../server/socketSetup';
import { hashSeatKey } from '../../modules/seatKey';
import { createServer, openTab, type Proof } from './helpers/waitingRoom';

const ROOM = 'DROP01';
const MIN = 60_000;
const hashOf = (guest: string) => createHash('sha256').update(guest).digest('hex');
const proofOf = (guest: string) => ({ guestTokenHash: hashOf(guest), seatKey: hashOf(`key of ${guest}`) });
const heldBy = (guest: string) => ({ guestTokenHash: hashOf(guest), seatKeyHash: hashSeatKey(proofOf(guest).seatKey) });
const hostProof = proofOf('host');
const guestProof: Proof = proofOf('guest');
let clock = Date.UTC(2027, 1, 1);

describe('a dropped connection', () => {
  let server: ReturnType<typeof createServer>;
  let host: ReturnType<typeof openTab>;
  let guest: ReturnType<typeof openTab>;
  const tabs: Array<ReturnType<typeof openTab>> = [];
  const open = (id: string) => { const t = openTab(server.io, server.sockets, id); tabs.push(t); return t; };
  const room = () => gsm.getGame(ROOM);
  const names = () => Object.keys(room()?.users ?? {});
  const wait = (minutes: number) => vi.advanceTimersByTimeAsync(minutes * MIN);
  const startRound = () => { Object.assign(room()!, { gameState: 'in-progress', letterGrid: [['a']], timerSeconds: 3000 }); };

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime((clock += 24 * 60 * MIN));
    server = createServer();
    gsm.createGame(ROOM, { hostSocketId: 'host', hostUsername: 'Host', roomName: 'r', language: 'en', allowLateJoin: true } as never);
    gsm.addUserToGame(ROOM, 'Host', 'host', { isHost: true, ...heldBy('host') });
    gsm.addUserToGame(ROOM, 'Guest', 'guest', heldBy('guest'));
    host = open('host');
    guest = open('guest');
    for (const id of ['host', 'guest']) await server.sockets.get(id)!.join(`game:${ROOM}`);
    startConnectionHealthCheck(server.io);
    setupCleanupTimers(server.io);
  });

  afterEach(() => {
    tabs.splice(0).forEach((t) => t.close());
    stopConnectionHealthCheck();
    clearCleanupTimers();
    if (room()) gsm.deleteGame(ROOM);
    saved.clear();
    vi.useRealTimers();
  });

  describe('during a round', () => {
    const score = () => { Object.assign(room()!.playerScores, { Guest: 42 }); room()!.playerWords.Guest = ['cat', 'dog']; };

    it('a phone back from a pocket after five minutes still has its seat and score', async () => {
      startRound();
      score();
      guest.hide();
      await vi.advanceTimersByTimeAsync(5_000);
      guest.drop('client namespace disconnect');
      await wait(5);
      await open('guest-2').join(ROOM, 'Guest', guestProof);
      expect(room()!.playerScores.Guest).toBe(42);
    });

    it('a visible page back after two and a half minutes still has its seat and score', async () => {
      startRound();
      score();
      guest.drop('ping timeout');
      await wait(2.5);
      expect(names()).toContain('Guest');
      expect(room()!.playerScores.Guest).toBe(42);
    });

    it('lets a ranked player whose seat is still held back in', async () => {
      startRound();
      Object.assign(room()!, { isRanked: true, allowLateJoin: false });
      score();
      guest.hide();
      await vi.advanceTimersByTimeAsync(5_000);
      guest.drop('client namespace disconnect');
      await wait(6);
      await open('guest-2').join(ROOM, 'Guest', guestProof);
      expect(room()!.playerScores.Guest).toBe(42);
    });

  });

  it('a seat dropped in a round is still freed when the round ends first', async () => {
    startRound();
    guest.drop('ping timeout');
    await wait(1);
    room()!.gameState = 'finished';
    gsm.resetGameForNewRound(ROOM);
    await wait(3);
    expect(names()).toEqual(['Host']);
  });

  it('a former host whose role moved on does not keep a seat for ever', async () => {
    host.drop('ping timeout');
    expect(room()!.hostUsername).toBe('Guest');
    await wait(4);
    expect(names()).toEqual(['Guest']);
  });

  describe('a full room', () => {
    const fill = async () => { await open('ann').join(ROOM, 'Ann', proofOf('ann')); };
    const pocket = async () => {
      guest.hide();
      await vi.advanceTimersByTimeAsync(5_000);
      guest.drop('client namespace disconnect');
    };

    it('lets the person who holds the seat back in as a player', async () => {
      await fill();
      await pocket();
      await wait(6);
      const back = open('guest-2');
      await back.join(ROOM, 'Guest', guestProof);
      expect(back.got('joinedAsSpectator')).toHaveLength(0);
      expect(back.got('joined')[0]).toMatchObject({ reconnected: true });
    });
  });

  describe('leaving while the join is still running', () => {
    const slowly = () => vi.mocked(isBlocked).mockImplementationOnce(() => new Promise((done) => setTimeout(() => done(null), 50)));
    const settle = async (...joins: Promise<void>[]) => { await vi.advanceTimersByTimeAsync(100); await Promise.all(joins); };

    it.each<[string, string, Proof]>([['a new player', 'Late', {}], ['somebody coming back', 'Guest', guestProof]])('seats %s no more', async (_, name, proof) => {
      if (name === 'Guest') guest.drop('transport close');
      const page = open('page');
      slowly();
      const joining = page.join(ROOM, name, proof);
      await vi.advanceTimersByTimeAsync(10);
      page.send('leaveRoom', { gameCode: ROOM.toLowerCase() });
      await settle(joining);
      expect(page.got('joined')).toEqual([]);
      expect(Object.values(room()!.users).map((u) => u.socketId)).toEqual(['host', 'guest']);
    });

    it('a join sent after leaving counts', async () => {
      const page = open('page');
      slowly();
      const first = page.join(ROOM, 'Late');
      await vi.advanceTimersByTimeAsync(10);
      page.send('leaveRoom', { gameCode: ROOM });
      await settle(first, page.join(ROOM, 'Later'));
      expect(names()).toEqual(['Host', 'Guest', 'Later']);
    });

    it('leaving another room does not stop it', async () => {
      const page = open('page');
      slowly();
      const joining = page.join(ROOM, 'Late');
      await vi.advanceTimersByTimeAsync(10);
      page.send('leaveRoom', { gameCode: 'OTHER1' });
      await settle(joining);
      expect(names()).toContain('Late');
    });
  });

  describe('two tabs of one person', () => {
    it('closing the newer one starts the normal hold, and the older one comes back with the same proof', async () => {
      const second = open('guest-2');
      await second.join(ROOM, 'Guest', guestProof);
      second.drop('transport close');
      expect(room()!.users.Guest).toMatchObject({ socketId: 'guest-2', disconnected: true });
      await guest.join(ROOM, 'Guest', guestProof);
      expect(room()!.users.Guest).toMatchObject({ socketId: 'guest', disconnected: false });
    });

    it('the older one is told to come back only once the newer one is closed', async () => {
      const lost = () => guest.got('error').filter((e) => e.code === 'PLAYER_NOT_IN_GAME').length;
      const second = open('guest-2');
      await second.join(ROOM, 'Guest', guestProof);
      await wait(1);
      expect(lost()).toBe(0);
      second.drop('transport close');
      await wait(0.2);
      expect(lost()).toBeGreaterThan(0);
    });
  });

  describe('a player who leaves while others are away', () => {
    it.each([['in the waiting room', false], ['in a running round', true]])('leaves their seats and scores %s, and the role passes to one of them', async (_, playing) => {
      if (playing) startRound();
      room()!.playerScores.Guest = 42;
      await open('third').join(ROOM, 'Third', proofOf('third'));
      guest.drop('transport close');
      tabs.at(-1)!.drop('transport close');
      host.send('leaveRoom', { gameCode: ROOM });
      expect(names()).toEqual(['Guest', 'Third']);
      const back = open('guest-2');
      await back.join(ROOM, 'Guest', guestProof);
      expect(back.got('joined')[0]).toMatchObject({ username: 'Guest', isHost: true });
      expect(room()!.playerScores.Guest).toBe(42);
    });

    it('the role goes on to whoever does come back', async () => {
      const third = open('third');
      await third.join(ROOM, 'Third', proofOf('third'));
      guest.drop('transport close');
      third.drop('transport close');
      host.send('leaveRoom', { gameCode: ROOM });
      await open('third-2').join(ROOM, 'Third', proofOf('third'));
      await wait(6);
      expect(room()).toMatchObject({ hostUsername: 'Third', hostSocketId: 'third-2' });
    });

    it.each(['join', 'createGame'])('going to another room (%s) leaves them too', async (how) => {
      const mover = open('mover');
      const account = '11111111-1111-4111-8111-111111111111';
      await mover.join(ROOM, 'Mover', { account });
      host.send('leaveRoom', { gameCode: ROOM });
      room()!.isRanked = true;
      guest.drop('transport close');
      expect(names()).toEqual(['Guest', 'Mover']);
      gsm.createGame('OTHER1', { hostSocketId: 'x', hostUsername: 'Host', roomName: 'r', language: 'en' } as never);
      registerCreateGameHandler(server.io, server.sockets.get('mover')!);
      await mover.send(how, { gameCode: how === 'join' ? 'OTHER1' : 'OTHER2', username: 'Mover', roomName: 'r', hostUsername: 'Mover', authUserId: account, language: 'en' });
      expect(names()).toEqual(['Guest']);
      for (const code of ['OTHER1', 'OTHER2']) gsm.deleteGame(code);
    });

    it('closes the room when nobody is left to come back', async () => {
      guest.send('leaveRoom', { gameCode: ROOM });
      host.send('leaveRoom', { gameCode: ROOM });
      expect(room()).toBeFalsy();
    });
  });

  describe.each(['join', 'createGame'])('an account that hosted a room goes to another one (%s)', (how) => {
    const account = '22222222-2222-4222-8222-222222222222';
    const goElsewhere = async (tab: ReturnType<typeof openTab>, id: string) => {
      const socket = server.sockets.get(id)!;
      socket.data.verifiedUserId = account;
      registerCreateGameHandler(server.io, socket);
      gsm.createGame('OTHER1', { hostSocketId: 'x', hostUsername: 'X', roomName: 'r', language: 'en' } as never);
      const gameCode = how === 'join' ? 'OTHER1' : 'OTHER2';
      await tab.send(how, { gameCode, username: 'Host', roomName: 'r', hostUsername: 'Host', authUserId: account, language: 'en' });
      expect(gsm.getGame(gameCode)!.users.Host).toMatchObject({ authUserId: account });
    };
    beforeEach(() => { gsm.addUserToGame(ROOM, 'Host', 'host', { isHost: true, authUserId: account }); });
    afterEach(() => { for (const code of ['OTHER1', 'OTHER2']) if (gsm.getGame(code)) gsm.deleteGame(code); });

    it('leaves the room to its new host, and people who are away keep their seats', async () => {
      host.drop('transport close');
      expect(room()!.hostUsername).toBe('Guest');
      guest.drop('transport close');
      await goElsewhere(open('host-2'), 'host-2');
      expect(names()).toEqual(['Guest']);
      expect(room()!.hostUsername).toBe('Guest');
    });

    it.each(['waiting', 'in-progress'])('having inherited the role, gives it back to the old host who is away (%s)', async (state) => {
      Object.assign(room()!.users.Host, { guestTokenHash: null, seatKeyHash: null, authUserId: null });
      gsm.addUserToGame(ROOM, 'Host', 'host', { isHost: true, ...heldBy('host') });
      gsm.addUserToGame(ROOM, 'Guest', 'guest', { authUserId: account });
      host.drop('transport close');
      expect(room()!.hostUsername).toBe('Guest');
      if (state === 'in-progress') startRound();
      await goElsewhere(guest, 'guest');
      expect(names()).toEqual(['Host']);
      const back = open('host-2');
      await back.join(ROOM, 'Host', hostProof);
      expect(back.got('joined')[0]).toMatchObject({ isHost: true });
      if (state === 'in-progress') return;
      registerStartGameHandler(server.io, server.sockets.get('host-2')!);
      // A start already in hand is answered right after the host check, so no round is dealt here.
      tryAcquireGameStart(ROOM);
      await back.send('startGame', { gameCode: ROOM, letterGrid: [['C', 'A'], ['T', 'S']], timerSeconds: 120, language: 'en' });
      releaseGameStart(ROOM);
      expect(back.got('error')).toMatchObject([{ code: 'GAME_ALREADY_STARTED' }]);
    });

    it('passes the role to a player who is there, even after a rename', async () => {
      renamePlayerInGame(room()!, 'Host', 'Renamed');
      await goElsewhere(host, 'host');
      expect(names()).toEqual(['Guest']);
      expect(room()!.hostUsername).toBe('Guest');
    });

    it.each([['nobody', false], ['only a bot', true]])('closes the room when %s is left', async (_, bot) => {
      gsm.removeUserFromGame(ROOM, 'Guest');
      if (bot) gsm.addUserToGame(ROOM, 'Robo', 'bot-1', { isBot: true } as never);
      if (bot) room()!.users.Robo.isBot = true;
      await goElsewhere(host, 'host');
      expect(!!room()).toBe(false);
    });

    it('closes a ranked room, which is never handed over', async () => {
      room()!.isRanked = true;
      await goElsewhere(host, 'host');
      expect(!!room()).toBe(false);
    });
  });

  describe('whose seat it is', () => {
    const strangers: Array<[string, Proof]> = [
      ['another account', { account: 'account-x' }],
      ['another guest', proofOf('x')],
      ['a guest without the token', {}],
    ];
    const owners: Array<[string, Proof]> = [['a guest', proofOf('owner')], ['an account', { account: 'account-1' }]];
    const seats = ['Host', 'Guest'] as const;
    const cases = strangers.flatMap(([who, proof]) => owners.flatMap(([owner, own]) => seats.map((seat) => ({ who, proof, owner, own, seat }))));
    const giveTo = (seat: string, own: Proof) =>
      Object.assign(room()!.users[seat], { guestTokenHash: own.guestTokenHash ?? null, seatKeyHash: hashSeatKey(own.seatKey), authUserId: own.account ?? null });

    it.each(cases)('$who does not get the $seat seat of $owner, connected or gone', async ({ proof, own, seat }) => {
      Object.assign(room()!, { isRanked: false });
      giveTo(seat, own);
      const holder = seat === 'Host' ? host : guest;
      const keepsHost = () => expect(room()!.hostUsername).toBe('Host');
      // Alone in the room, so the host role is not handed on when the host drops.
      if (seat === 'Host') gsm.removeUserFromGame(ROOM, 'Guest');
      for (const id of ['x1', 'x2']) {
        const stranger = open(id);
        await stranger.join(ROOM, seat, proof);
        expect(stranger.got('joined')[0]).toMatchObject({ isHost: false });
        expect(stranger.got('joined')[0].username).not.toBe(seat);
        expect(room()!.users[seat].socketId).toBe(seat.toLowerCase());
        expect(room()!.hostSocketId).toBe('host');
        keepsHost();
        await stranger.send('leaveRoom', { gameCode: ROOM, username: stranger.got('joined')[0].username });
        if (id === 'x1') {
          if (seat === 'Host') room()!.isRanked = true;
          holder.drop('transport close');
          room()!.isRanked = false;
        }
      }
    });

    it.each(strangers)('%s is refused in a class', async (_, proof) => {
      room()!.isClassroom = true;
      giveTo('Host', owners[1][1]);
      host.drop('transport close');
      await expect(open('x').join(ROOM, 'Host', proof)).rejects.toThrow('PLAYER_USERNAME_TAKEN');
      expect(room()!.hostSocketId).toBe('host');
    });

    it.each(seats)('an old connection of someone who had the %s name before gets nothing when the new holder leaves', async (seat) => {
      Object.assign(room()!, { isRanked: true });
      const old = seat === 'Host' ? host : guest;
      gsm.updateUserSocketId(ROOM, seat, 'new');
      if (seat === 'Host') gsm.updateHostSocketId(ROOM, 'new');
      giveTo(seat, proofOf('after'));
      open('new').drop('transport close');
      Object.assign(room()!, { isRanked: false });
      old.show();
      old.send('leaveRoom', { gameCode: ROOM, username: seat });
      old.send('disconnect', 'transport close');
      await open('old-2').join(ROOM, seat, proofOf('before'));
      expect(room()!.users[seat]).toMatchObject({ socketId: 'new', disconnected: true });
      expect(room()).toMatchObject({ hostUsername: 'Host', hostSocketId: seat === 'Host' ? 'new' : 'host' });
    });

    it('a watcher who became a player can leave', async () => {
      gsm.addSpectatorToGame(ROOM, 'Sam', 'sam', {} as never);
      const sam = open('sam');
      sam.send('upgradeToPlayer', { gameCode: ROOM });
      expect(names()).toContain('Sam');
      sam.send('leaveRoom', { gameCode: ROOM, username: 'Sam' });
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('nobody can leave on behalf of the host, which would pass the role on', async () => {
      gsm.createGame('OTHER1', { hostSocketId: 'x', hostUsername: 'Host', roomName: 'r', language: 'en' } as never);
      gsm.addUserToGame('OTHER1', 'Host', 'x', { isHost: true });
      for (const id of ['x', 'unseated']) open(id).send('leaveRoom', { gameCode: ROOM, username: 'Host' });
      expect(room()).toMatchObject({ hostUsername: 'Host', hostSocketId: 'host' });
      expect(names()).toEqual(['Host', 'Guest']);
      gsm.deleteGame('OTHER1');
    });

    it('the host can remove a watcher who became a player, who is told', async () => {
      gsm.addSpectatorToGame(ROOM, 'Sam', 'sam', {} as never);
      const sam = open('sam');
      sam.send('upgradeToPlayer', { gameCode: ROOM });
      host.send('kickPlayer', { targetUsername: 'Sam' });
      expect(names()).toEqual(['Host', 'Guest']);
      expect(sam.kicked()).toEqual([{ reason: 'host' }]);
    });

    it('a blocked guest who reloads is refused', async () => {
      vi.mocked(isBlocked).mockImplementation(async ({ guestSessionId }) => (guestSessionId === 'blocked' ? { blockType: 'guest_session' } as never : null));
      guest.drop('transport close');
      await expect(open('guest-2').join(ROOM, 'Guest', { ...guestProof, guestSessionId: 'blocked' })).rejects.toThrow('PLAYER_BLOCKED');
      expect(room()!.users.Guest.disconnected).toBe(true);
      vi.mocked(isBlocked).mockResolvedValue(null);
    });

    it('a seat without proof is not given to its name while its connection is alive', async () => {
      Object.assign(room()!.users.Guest, { guestTokenHash: null, seatKeyHash: null });
      const other = open('x');
      await other.join(ROOM, 'Guest');
      expect(other.got('joined')[0].username).not.toBe('Guest');
      expect(room()!.users.Guest.socketId).toBe('guest');
    });

    it('a seat without proof goes back to its name once the connection is gone', async () => {
      Object.assign(room()!.users.Guest, { guestTokenHash: null, seatKeyHash: null });
      guest.drop('transport close');
      await open('guest-2').join(ROOM, 'Guest');
      expect(room()!.users.Guest.socketId).toBe('guest-2');
    });

    it('a host seat without proof is never given to its name', async () => {
      Object.assign(room()!.users.Host, { guestTokenHash: null, seatKeyHash: null });
      room()!.isRanked = true;
      host.drop('transport close');
      room()!.isRanked = false;
      const other = open('x');
      await other.join(ROOM, 'Host');
      expect(other.got('joined')[0]).toMatchObject({ isHost: false });
      expect(room()).toMatchObject({ hostUsername: 'Host', hostSocketId: 'host' });
    });

    it.each([['in the waiting room', false], ['in a running round', true]])('a bot keeps its seat and score when someone joins with its name %s', async (_, playing) => {
      gsm.removeUserFromGame(ROOM, 'Guest');
      gsm.addUserToGame(ROOM, 'Bot', 'bot-1');
      Object.assign(room()!.users.Bot, { isBot: true });
      if (playing) startRound();
      room()!.playerScores.Bot = 42;
      const person = open('x');
      await person.join(ROOM, 'Bot', proofOf('x'));
      expect(person.got('joined')[0].username).toBe('Bot 2');
      expect(room()!.users.Bot).toMatchObject({ isBot: true, socketId: 'bot-1' });
      expect(room()!.playerScores).toMatchObject({ Bot: 42, 'Bot 2': 0 });
    });

    it('the name of a bot is taken in a class', async () => {
      room()!.isClassroom = true;
      gsm.addUserToGame(ROOM, 'Bot', 'bot-1');
      Object.assign(room()!.users.Bot, { isBot: true });
      await expect(open('x').join(ROOM, 'Bot', proofOf('x'))).rejects.toThrow('PLAYER_USERNAME_TAKEN');
    });

    it('someone watching under a name that was taken since does not get that seat', async () => {
      gsm.addSpectatorToGame(ROOM, 'Guest', 'watcher', {} as never);
      expect(gsm.upgradeSpectatorToPlayer(ROOM, 'Guest')).toBe(false);
      expect(room()!.users.Guest.socketId).toBe('guest');
    });

    it('a guest who reloads the page sends the token and gets the seat', async () => {
      guest.drop('transport close');
      await open('guest-2').join(ROOM, 'Guest', proofOf('guest'));
      expect(room()!.users.Guest).toMatchObject({ socketId: 'guest-2', disconnected: false });
    });

    it('a guest who has just signed in keeps the seat, which is then the account\'s', async () => {
      guest.drop('transport close');
      await open('guest-2').join(ROOM, 'Guest', { account: 'account-1', ...guestProof });
      expect(room()!.users.Guest).toMatchObject({ socketId: 'guest-2', authUserId: 'account-1' });
    });

    it('two joins of one page are handled one at a time', async () => {
      guest.drop('transport close');
      const back = open('guest-2');
      vi.mocked(isBlocked).mockImplementationOnce(() => new Promise((done) => setTimeout(() => done(null), 50)));
      const both = Promise.all([back.join(ROOM, 'Guest', guestProof), back.join(ROOM, 'Guest')]);
      await vi.advanceTimersByTimeAsync(100);
      await both;
      expect(names()).toEqual(['Host', 'Guest']);
      expect(room()!.users.Guest.socketId).toBe('guest-2');
    });

    it('a page that names its seat first and proves it second ends with that seat only', async () => {
      const back = open('guest-2');
      room()!.playerScores.Guest = 42;
      await back.join(ROOM, 'Guest');
      expect(names()).toEqual(['Host', 'Guest', 'Guest 2']);
      await back.join(ROOM, 'Guest', guestProof);
      expect(names()).toEqual(['Host', 'Guest']);
      expect(room()!.users.Guest.socketId).toBe('guest-2');
      expect(room()!.playerScores).toEqual({ Host: 0, Guest: 42 });
      expect(gsm.getUsernameBySocketId('guest-2')).toBe('Guest');
    });
  });

  describe('the room', () => {
    it('stays while a guest is looking at it, though the host is in another tab', async () => {
      host.hide();
      await wait(40);
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('stays for a guest whose host has gone, and the guest becomes the host', async () => {
      host.drop('transport close');
      await wait(40);
      expect(room()!.hostUsername).toBe('Guest');
    });

    it('does not count people who have moved on to another room as still in it', async () => {
      gsm.createGame('OTHER1', { hostSocketId: 'host', hostUsername: 'Host', roomName: 'r', language: 'en' } as never);
      for (const [name, id] of [['Host', 'host'], ['Guest', 'guest']]) gsm.addUserToGame('OTHER1', name, id);
      await wait(16);
      expect(room()).toBeFalsy();
      gsm.deleteGame('OTHER1');
    });

    it('closes after six hours of waiting, counted from the last round', async () => {
      await wait(5 * 60);
      startRound();
      await wait(2 * 60);
      room()!.gameState = 'finished';
      gsm.resetGameForNewRound(ROOM);
      await wait(5.8 * 60);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(20);
      expect(room()).toBeFalsy();
    });

    it('is cleaned up once nobody is connected', async () => {
      await wait(20);
      guest.drop('transport close');
      host.drop('transport close');
      await wait(16);
      expect(room()).toBeFalsy();
    });
  });

  describe('a server that is killed without a warning', () => {
    const crash = async (lastSaved: () => void = () => {}) => {
      const game = room()!;
      lastSaved();
      const users = Object.fromEntries(Object.entries(game.users).map(([n, { socketId: _s, ...u }]) => [n, u]));
      saved.set(ROOM, JSON.stringify({ ...game, users: Object.keys(users), usersV2: users, letterPositions: [] }));
      tabs.splice(0).forEach((t) => t.close());
      stopConnectionHealthCheck();
      clearCleanupTimers();
      gsm.deleteGame(ROOM);
      server = createServer();
      expect(await gsm.restoreAllGamesFromRedis()).toBe(1);
      startConnectionHealthCheck(server.io);
      setupCleanupTimers(server.io);
    };

    it('a pocketed phone gets a fresh ten minutes, however long it was away before', async () => {
      guest.hide();
      await vi.advanceTimersByTimeAsync(5_000);
      guest.drop('client namespace disconnect');
      await wait(9);
      await crash();
      await open('host-2').join(ROOM, 'Host', hostProof);
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(2);
      expect(names()).toEqual(['Host']);
    });

    it('someone the save never saw leave gets the same', async () => {
      await crash();
      await open('host-2').join(ROOM, 'Host', hostProof);
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(2);
      expect(names()).toEqual(['Host']);
      await open('guest-2').join(ROOM, 'Guest', guestProof);
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('shows people who are not back yet as gone, and does not wait for them to be ready', async () => {
      await crash();
      await open('host-2').join(ROOM, 'Host', hostProof);
      expect(gsm.getGameUsers(ROOM).map((u) => [u.username, u.disconnected])).toEqual([['Host', false], ['Guest', true]]);
      expect(gsm.getPlayersReadyCount(ROOM)!.totalPlayers).toBe(0);
      await open('guest-2').join(ROOM, 'Guest', guestProof);
      expect(gsm.getGameUsers(ROOM).every((u) => !u.disconnected)).toBe(true);
      expect(gsm.getPlayersReadyCount(ROOM)!.totalPlayers).toBe(1);
    });

    it('a guest who is not back yet does not become the host', async () => {
      gsm.addUserToGame(ROOM, 'Zed', 'zed');
      await crash();
      await open('zed-2').join(ROOM, 'Zed');
      await wait(6);
      expect(room()!.hostUsername).toBe('Zed');
    });

    it('people who come back are not timed out later', async () => {
      await wait(15);
      await crash();
      await open('host-2').join(ROOM, 'Host', hostProof);
      await open('guest-2').join(ROOM, 'Guest', guestProof);
      await wait(40);
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('a host who never comes back hands the room to a guest who did', async () => {
      await crash();
      await open('guest-2').join(ROOM, 'Guest', guestProof);
      await wait(6);
      expect(room()!.hostUsername).toBe('Guest');
    });

    it('bots do not show as gone', async () => {
      gsm.addUserToGame(ROOM, 'Bot', 'bot-1', { isHost: false });
      Object.assign(room()!.users.Bot, { isBot: true });
      await crash();
      await open('host-2').join(ROOM, 'Host', hostProof);
      expect(gsm.getGameUsers(ROOM).find((u) => u.username === 'Bot')?.disconnected).toBe(false);
      await wait(15);
      expect(names()).toEqual(['Host', 'Bot']);
    });

    it('a class keeps the students who come back and frees the rest after ten minutes', async () => {
      room()!.isClassroom = true;
      gsm.addUserToGame(ROOM, 'Pupil', 'pupil', heldBy('pupil'));
      await crash();
      gsm.updateUserSocketId(ROOM, 'Host', 'host-2');
      gsm.updateHostSocketId(ROOM, 'host-2');
      open('host-2');
      gsm.updateUserSocketId(ROOM, 'Pupil', 'pupil-2');
      open('pupil-2');
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest', 'Pupil']);
      await wait(6);
      expect(names()).toEqual(['Host', 'Pupil']);
    });

    it('a room saved by an older version restores the same way', async () => {
      await crash(() => {
        for (const u of Object.values(room()!.users)) {
          for (const key of ['lastHeartbeatAt', 'joinedAt', 'presenceStatus', 'hiddenSince', 'heldUntil', 'olderSocketIds'] as const) delete u[key];
          Object.assign(u, { lastActivity: 1, lastHeartbeat: 1 });
        }
      });
      await open('host-2').join(ROOM, 'Host', hostProof);
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(2);
      expect(names()).toEqual(['Host']);
    });

    describe('seats stored by the previous release, whose pages rejoin with a bare name', () => {
      const savedByOldServer = (host: Proof = hostProof) => crash(() => {
        for (const u of Object.values(room()!.users)) {
          delete u.joinedAt;
          delete u.seatKeyHash;
        }
        room()!.users.Host.guestTokenHash = host.guestTokenHash ?? null;
        room()!.users.Host.authUserId = host.account ?? null;
      });

      it.each([['with a token', hostProof], ['with nothing', {}]])('a host seat %s goes back by name, role included, and so does a guest\'s', async (_, proof) => {
        await savedByOldServer(proof);
        for (const name of ['Host', 'Guest']) {
          const page = open(`${name}-2`);
          await page.join(ROOM, name);
          expect(page.got('joined')[0]).toMatchObject({ username: name, isHost: name === 'Host' });
        }
        expect(names()).toEqual(['Host', 'Guest']);
      });

      it.each<[string, Proof, Proof]>([
        ['another guest\'s token', hostProof, proofOf('x')],
        ['no sign-in for an account\'s seat', { account: 'account-1' }, {}],
      ])('but not with %s', async (_, own, proof) => {
        await savedByOldServer(own);
        const other = open('x');
        await other.join(ROOM, 'Host', proof);
        expect(other.got('joined')[0]).toMatchObject({ username: 'Host 2', isHost: false });
      });

      it('and not while the seat is in use', async () => {
        await savedByOldServer();
        await open('host-2').join(ROOM, 'Host');
        const other = open('x');
        await other.join(ROOM, 'Host');
        expect(other.got('joined')[0]).toMatchObject({ username: 'Host 2', isHost: false });
      });

      it('only once: after a second drop the bare name gets a new seat, which goes when the proof follows', async () => {
        await savedByOldServer();
        const first = open('host-2');
        await first.join(ROOM, 'Host');
        await first.join(ROOM, 'Host', hostProof);
        room()!.playerScores.Host = 42;
        first.drop('transport close');

        const second = open('host-3');
        await second.join(ROOM, 'Host');
        expect(second.got('joined').at(-1)).toMatchObject({ username: 'Host 2', isHost: false });
        await second.join(ROOM, 'Host', hostProof);
        expect(second.got('joined').at(-1)).toMatchObject({ username: 'Host', isHost: true });
        expect(names()).toEqual(['Host', 'Guest']);
        expect(room()!.playerScores.Host).toBe(42);
      });

      it('never a bot\'s', async () => {
        await savedByOldServer();
        room()!.users.Guest.isBot = true;
        const other = open('x');
        await other.join(ROOM, 'Guest');
        expect(other.got('joined')[0].username).toBe('Guest 2');
      });

      it('an account\'s seat goes back to the account, whatever name it types', async () => {
        await savedByOldServer({ account: 'account-1' });
        const owner = open('host-2');
        await owner.join(ROOM, 'Host', { account: 'account-1' });
        expect(owner.got('joined')[0]).toMatchObject({ username: 'Host', isHost: true });
      });

      it('no seat made by this release is without the mark, whichever way it was made', async () => {
        const unmarked = (code: string) => Object.entries(gsm.getGame(code)?.users ?? { missing: {} }).filter(([, u]) => !('joinedAt' in u && u.joinedAt)).map(([n]) => n);
        for (const [code, kind] of [['MAKE01', {}], ['MAKE02', { isQuickPlay: true }], ['MAKE03', { isPrivate: true }]] as const) {
          const maker = open(`maker-${code}`);
          registerCreateGameHandler(server.io, server.sockets.get(`maker-${code}`)!);
          registerBotHandlers(server.io, server.sockets.get(`maker-${code}`)!);
          await maker.send('createGame', { gameCode: code, roomName: 'r', hostUsername: 'Maker', language: 'en', ...kind });
          if (code === 'MAKE01') await maker.send('addBot', { difficulty: 'easy' });
          const player = open(`player-${code}`);
          if (code === 'MAKE03') gsm.setTournamentIdForGame(code, 't1');
          await player.join(code, 'Player', guestProof);
          if (code !== 'MAKE01') gsm.addSpectatorToGame(code, 'Watcher', `watcher-${code}`, {} as never);
          expect(gsm.upgradeSpectatorToPlayer(code, 'Watcher')).toBe(code !== 'MAKE01');
          renamePlayerInGame(gsm.getGame(code)!, 'Player', 'Renamed');
          expect(Object.keys(gsm.getGame(code)!.users)).toEqual(expect.arrayContaining(['Maker', 'Renamed']));
          expect(Object.keys(gsm.getGame(code)!.users)).toHaveLength(3);
          expect(unmarked(code)).toEqual([]);
        }
        expect(Object.values(gsm.getGame('MAKE01')!.users).some((u) => u.isBot)).toBe(true);

        db.classRoom = { room_code: 'CLASS1', teacher_id: 'teacher', host_identity: { userId: 'teacher', username: 'Teacher' }, roster: [{ userId: 's1', username: 'Pupil' }] };
        expect(await restoreLiveRoomFromDb('CLASS1')).toBe(true);
        db.classRoom = null;
        await open('late').join('CLASS1', 'Late', proofOf('late'));
        expect(Object.keys(gsm.getGame('CLASS1')!.users)).toEqual(['Teacher', 'Pupil', 'Late']);
        expect(unmarked('CLASS1')).toEqual([]);

        await crash();
        expect(unmarked(ROOM)).toEqual([]);
        for (const code of ['MAKE01', 'MAKE02', 'MAKE03', 'CLASS1']) gsm.deleteGame(code);
      });

      it('seats are made in these places only; a new one must set the mark', () => {
        const root = path.resolve(__dirname, '../..');
        const makers = readdirSync(root, { recursive: true, encoding: 'utf8' })
          .filter((f) => f.endsWith('.ts') && !/node_modules|dist\/|__tests__|\.test\./.test(f))
          .filter((f) => /\.users\[[^\]]+\] = |\.users = \{/.test(readFileSync(path.join(root, f), 'utf8')));
        expect(makers.sort()).toEqual(['modules/playerRename.ts', 'modules/spectatorManager.ts', 'modules/userManager.ts']);
      });

      it('a seat of this release needs its proof after a restart', async () => {
        await crash();
        const other = open('x');
        await other.join(ROOM, 'Host');
        expect(other.got('joined')[0]).toMatchObject({ username: 'Host 2', isHost: false });
      });
    });

    it('a room nobody comes back to is cleaned up', async () => {
      await crash();
      await wait(25);
      expect(room()).toBeFalsy();
    });
  });
});
