/**
 * What happens to a seat, a score and a room when connections drop. Real game state and handlers,
 * real save and restore; only the wire and the Redis client are faked.
 */
import { createHash } from 'crypto';
import { vi } from 'vitest';

vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: vi.fn() }) }));
vi.mock('../../modules/blockListManager', () => ({ isBlocked: vi.fn().mockResolvedValue(null) }));
vi.mock('../../modules/notificationService', () => ({ notifyPlayerJoined: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../utils/consts', async (original) => ({ ...(await original<object>()), MAX_PLAYERS_PER_ROOM: 3 }));
const { saved } = vi.hoisted(() => ({ saved: new Map<string, string>() }));
vi.mock('../../redisClient', async (original) => ({
  ...(await original<object>()),
  getGameState: vi.fn(async (code: string) => (saved.has(code) ? JSON.parse(saved.get(code)!) : null)),
  saveGameState: vi.fn(async () => true),
  deleteGameState: vi.fn(async () => true),
  getAllGameCodes: vi.fn(async () => [...saved.keys()]),
}));

import gsm from '../../modules/gameStateManager';
import { startConnectionHealthCheck, stopConnectionHealthCheck } from '../presenceHandler';
import { setupCleanupTimers, clearCleanupTimers } from '../../../server/socketSetup';
import { createServer, openTab } from './helpers/waitingRoom';

const ROOM = 'DROP01';
const MIN = 60_000;
const hashOf = (guest: string) => createHash('sha256').update(guest).digest('hex');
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
    vi.setSystemTime((clock += 240 * MIN));
    server = createServer();
    gsm.createGame(ROOM, { hostSocketId: 'host', hostUsername: 'Host', roomName: 'r', language: 'en', allowLateJoin: true } as never);
    gsm.addUserToGame(ROOM, 'Host', 'host', { isHost: true });
    gsm.addUserToGame(ROOM, 'Guest', 'guest', { guestTokenHash: hashOf('guest') });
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
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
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

    it('gives the score back to the same person when the seat is gone but the round is still on', async () => {
      startRound();
      score();
      guest.drop('ping timeout');
      await wait(4);
      expect(names()).toEqual(['Host']);
      const back = open('guest-2');
      await back.join(ROOM, 'Guest', hashOf('guest'));
      expect(room()!.playerScores.Guest).toBe(42);
      expect(room()!.playerWords.Guest).toEqual(['cat', 'dog']);
      expect(back.got('joined')[0]).toMatchObject({ reconnected: true });
    });

    it('does not give the score to someone else using the name', async () => {
      startRound();
      score();
      guest.drop('ping timeout');
      await wait(4);
      await open('x1').join(ROOM, 'Guest', hashOf('other'));
      expect(room()!.playerScores.Guest).toBe(0);
    });

    it('tells someone who only has the name, as after a page reload, that the seat was given up', async () => {
      startRound();
      score();
      guest.drop('ping timeout');
      await wait(4);
      const back = open('guest-2');
      await back.join(ROOM, 'Guest');
      expect(back.got('seatExpired')).toHaveLength(1);
      expect(room()!.playerScores.Guest).toBe(0);
    });

    it('lets a ranked player whose seat is still held back in', async () => {
      startRound();
      Object.assign(room()!, { isRanked: true, allowLateJoin: false });
      score();
      guest.hide();
      await vi.advanceTimersByTimeAsync(5_000);
      guest.drop('client namespace disconnect');
      await wait(6);
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
      expect(room()!.playerScores.Guest).toBe(42);
    });

    it('does not carry the score into the next round', async () => {
      startRound();
      score();
      guest.drop('ping timeout');
      await wait(4);
      gsm.resetGameForNewRound(ROOM, { abortLiveRound: true });
      startRound();
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
      expect(room()!.playerScores.Guest).toBe(0);
    });

    it('tells someone who comes back after the round ended that the seat was given up', async () => {
      startRound();
      score();
      guest.drop('ping timeout');
      await wait(4);
      room()!.gameState = 'finished';
      const back = open('guest-2');
      await back.join(ROOM, 'Guest', hashOf('guest'));
      expect(back.got('seatExpired')).toHaveLength(1);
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
    const fill = async () => { await open('ann').join(ROOM, 'Ann', hashOf('ann')); };
    const pocket = async () => {
      guest.hide();
      await vi.advanceTimersByTimeAsync(5_000);
      guest.drop('client namespace disconnect');
    };

    it('gives the seat of whoever has been gone longest to a new player, after three minutes', async () => {
      await fill();
      await pocket();
      await wait(2);
      await open('early').join(ROOM, 'Early', hashOf('early'));
      expect(names()).toEqual(['Host', 'Guest', 'Ann']);
      await wait(1.5);
      await open('bea').join(ROOM, 'Bea', hashOf('bea'));
      expect(names()).toEqual(['Host', 'Ann', 'Bea']);
    });

    it('lets the person who holds the seat back in as a player', async () => {
      await fill();
      await pocket();
      await wait(6);
      const back = open('guest-2');
      await back.join(ROOM, 'Guest', hashOf('guest'));
      expect(back.got('joinedAsSpectator')).toHaveLength(0);
      expect(back.got('joined')[0]).toMatchObject({ reconnected: true });
    });
  });

  describe('two tabs of one person', () => {
    it('closing the newer one leaves the seat with the older one', async () => {
      const second = open('guest-2');
      await second.join(ROOM, 'Guest', hashOf('guest'));
      second.drop('transport close');
      expect(room()!.users.Guest).toMatchObject({ socketId: 'guest' });
      expect(room()!.users.Guest.disconnected).toBeFalsy();
      await wait(12);
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('closing both frees it', async () => {
      const second = open('guest-2');
      await second.join(ROOM, 'Guest', hashOf('guest'));
      second.drop('transport close');
      guest.drop('transport close');
      await wait(3.5);
      expect(names()).toEqual(['Host']);
    });

    it('works for the host too', async () => {
      const second = open('host-2');
      await second.join(ROOM, 'Host');
      expect(room()!.hostSocketId).toBe('host-2');
      second.drop('transport close');
      expect(room()).toMatchObject({ hostUsername: 'Host', hostSocketId: 'host' });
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

    it.each([['a full', true], ['a half-empty', false]])('stays for someone watching %s one after all the players have gone', async (_, full) => {
      if (full) await open('ann').join(ROOM, 'Ann', hashOf('ann'));
      gsm.addSpectatorToGame(ROOM, 'Sam', 'sam', {} as never);
      open('sam');
      tabs.filter((t) => t !== tabs.at(-1)).reverse().forEach((t) => t.drop('transport close'));
      await wait(40);
      expect(room()?.hostUsername).toBe('Sam');
      expect(names()).toEqual(['Sam']);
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
      await open('host-2').join(ROOM, 'Host');
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(2);
      expect(names()).toEqual(['Host']);
    });

    it('someone the save never saw leave gets the same', async () => {
      await crash();
      await open('host-2').join(ROOM, 'Host');
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(2);
      expect(names()).toEqual(['Host']);
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('shows people who are not back yet as gone, and does not wait for them to be ready', async () => {
      await crash();
      await open('host-2').join(ROOM, 'Host');
      expect(gsm.getGameUsers(ROOM).map((u) => [u.username, u.disconnected])).toEqual([['Host', false], ['Guest', true]]);
      expect(gsm.getPlayersReadyCount(ROOM)!.totalPlayers).toBe(0);
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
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
      await open('host-2').join(ROOM, 'Host');
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
      await wait(40);
      expect(names()).toEqual(['Host', 'Guest']);
    });

    it('a host who never comes back hands the room to a guest who did', async () => {
      await crash();
      await open('guest-2').join(ROOM, 'Guest', hashOf('guest'));
      await wait(6);
      expect(room()!.hostUsername).toBe('Guest');
    });

    it('bots do not show as gone', async () => {
      gsm.addUserToGame(ROOM, 'Bot', 'bot-1', { isHost: false });
      Object.assign(room()!.users.Bot, { isBot: true });
      await crash();
      await open('host-2').join(ROOM, 'Host');
      expect(gsm.getGameUsers(ROOM).find((u) => u.username === 'Bot')?.disconnected).toBe(false);
      await wait(15);
      expect(names()).toEqual(['Host', 'Bot']);
    });

    it('a class keeps the students who come back and frees the rest after ten minutes', async () => {
      room()!.isClassroom = true;
      gsm.addUserToGame(ROOM, 'Pupil', 'pupil', { guestTokenHash: hashOf('pupil') });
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
      await open('host-2').join(ROOM, 'Host');
      await wait(9);
      expect(names()).toEqual(['Host', 'Guest']);
      await wait(2);
      expect(names()).toEqual(['Host']);
    });

    it('a room nobody comes back to is cleaned up', async () => {
      await crash();
      await wait(25);
      expect(room()).toBeFalsy();
    });
  });
});
