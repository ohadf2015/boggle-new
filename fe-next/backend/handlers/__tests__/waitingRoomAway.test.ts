/**
 * Who loses a seat in a waiting room. Real game state, presence handlers and health check; only the
 * wire is faked, and the fake client sends what hooks/usePresence.ts sends.
 */
import { createHash } from 'crypto';
import { vi } from 'vitest';
import type { Socket } from 'socket.io';

vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../../modules/gameState/persistence', () => ({
  persistGameState: vi.fn(),
  persistGameStateNow: vi.fn().mockResolvedValue(undefined),
  restoreGameFromRedis: vi.fn().mockResolvedValue(null),
  restoreAllGamesFromRedis: vi.fn().mockResolvedValue(0),
  getAllGameCodesFromRedis: vi.fn().mockResolvedValue([]),
  deleteGameFromRedis: vi.fn(),
  clearPersistTimer: vi.fn(),
}));
const { capture } = vi.hoisted(() => ({ capture: vi.fn() }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture }) }));

import gsm from '../../modules/gameStateManager';
import { startConnectionHealthCheck, stopConnectionHealthCheck } from '../presenceHandler';
import { createServer, openTab } from './helpers/waitingRoom';

const ROOM = 'AWAY01';
const MIN = 60_000;
// The rate limiter outlives a test, so each one starts later than the last ended.
let clock = Date.UTC(2026, 11, 22);

describe('waiting room: who is away', () => {
  let server: ReturnType<typeof createServer>;
  let guest: ReturnType<typeof openTab>;
  let host: ReturnType<typeof openTab>;
  const seated = () => Object.keys(gsm.getGame(ROOM)?.users ?? {}).includes('Guest');

  beforeEach(() => {
    vi.useFakeTimers();
    capture.mockClear();
    vi.setSystemTime((clock += 120 * MIN));
    server = createServer();
    gsm.createGame(ROOM, { hostSocketId: 'host', hostUsername: 'Host', roomName: 'r', language: 'en' } as never);
    gsm.addUserToGame(ROOM, 'Host', 'host', { isHost: true });
    gsm.addUserToGame(ROOM, 'Guest', 'guest', { guestSessionId: 'session-1', guestTokenHash: createHash('sha256').update('session-1').digest('hex') });
    guest = openTab(server.io, server.sockets, 'guest');
    host = openTab(server.io, server.sockets, 'host');
    startConnectionHealthCheck(server.io);
  });

  afterEach(() => {
    guest.close();
    host.close();
    stopConnectionHealthCheck();
    gsm.deleteGame(ROOM);
    vi.useRealTimers();
  });

  it('keeps a player who is tapping around', () => {
    vi.advanceTimersByTime(30 * MIN);
    expect(guest.kicked()).toEqual([]);
    expect(seated()).toBe(true);
    expect(guest.warnings()).toBe(0);
  });

  it('keeps a player who sits still and reads', () => {
    guest.sitStill();
    vi.advanceTimersByTime(30 * MIN);
    expect(seated()).toBe(true);
    expect(guest.warnings()).toBe(0);
  });

  it('keeps a visible tab that lost focus to another window', () => {
    guest.blur();
    vi.advanceTimersByTime(30 * MIN);
    expect(seated()).toBe(true);
  });

  it('keeps a player who spends nine minutes in a chat app inviting a friend', () => {
    guest.hide();
    vi.advanceTimersByTime(9 * MIN);
    guest.show();
    vi.advanceTimersByTime(9 * MIN);
    expect(seated()).toBe(true);
    expect(guest.kicked()).toEqual([]);
  });

  it('warns and then removes a Ready player whose page stays hidden', () => {
    guest.ready();
    guest.hide();
    vi.advanceTimersByTime(9.5 * MIN);
    expect(guest.warnings()).toBe(1);
    expect(seated()).toBe(true);
    vi.advanceTimersByTime(2 * MIN);
    expect(seated()).toBe(false);
  });

  describe('a round', () => {
    const play = (minutes: number) => {
      gsm.getGame(ROOM)!.gameState = 'in-progress';
      vi.advanceTimersByTime(minutes * MIN);
      gsm.getGame(ROOM)!.gameState = 'finished';
      gsm.resetGameForNewRound(ROOM);
    };

    it('nobody is warned or removed while it runs', () => {
      guest.hide();
      gsm.getGame(ROOM)!.gameState = 'in-progress';
      vi.advanceTimersByTime(30 * MIN);
      expect(guest.warnings()).toBe(0);
      expect(seated()).toBe(true);
    });

    it('someone who played a long one is not warned or removed when the room waits again', () => {
      play(12);
      vi.advanceTimersByTime(17 * MIN);
      expect(guest.warnings()).toBe(0);
      expect(seated()).toBe(true);
    });

    it('time spent in another tab during it does not count; the ten minutes start when the room waits again', () => {
      guest.hide();
      play(12);
      vi.advanceTimersByTime(8.5 * MIN);
      expect(guest.warnings()).toBe(0);
      expect(seated()).toBe(true);
      vi.advanceTimersByTime(MIN);
      expect(guest.warnings()).toBe(1);
      expect(seated()).toBe(true);
      vi.advanceTimersByTime(1.5 * MIN);
      expect(seated()).toBe(false);
    });

    it('a warning from before it does not count after it', () => {
      guest.hide();
      vi.advanceTimersByTime(9.5 * MIN);
      expect(guest.warnings()).toBe(1);
      play(3);
      vi.advanceTimersByTime(8 * MIN);
      expect(guest.warnings()).toBe(1);
      expect(seated()).toBe(true);
    });
  });

  it('keeps thirty guests who joined at different times and leave the page open for 17 minutes', () => {
    const tabs = Array.from({ length: 30 }, (_, i) => {
      vi.advanceTimersByTime(20_000);
      gsm.addUserToGame(ROOM, `G${i}`, `g${i}`);
      const tab = openTab(server.io, server.sockets, `g${i}`);
      if (i % 2) tab.sitStill();
      return tab;
    });
    vi.advanceTimersByTime(17 * MIN);
    expect(Object.keys(gsm.getGame(ROOM)!.users)).toHaveLength(32);
    expect(tabs.reduce((n, t) => n + t.warnings(), 0)).toBe(0);
    tabs.forEach((t) => t.close());
  });

  it('keeps a player on an app version that never says whether it is hidden', () => {
    guest.close();
    const old = openTab(server.io, server.sockets, 'guest', { oldApp: true });
    old.hide();
    vi.advanceTimersByTime(30 * MIN);
    expect(seated()).toBe(true);
    old.close();
  });

  it('warns, then removes, a player who walked away from a hidden tab', () => {
    guest.hide();
    vi.advanceTimersByTime(9.5 * MIN);
    expect(guest.warnings()).toBe(1);
    expect(seated()).toBe(true);
    vi.advanceTimersByTime(2 * MIN);
    expect(guest.kicked()).toEqual([{ reason: 'inactive' }]);
    expect(seated()).toBe(false);
    expect(gsm.getGame(ROOM)!.kickedPlayers?.has('Guest') ?? false).toBe(false);
  });

  it('coming back after the warning keeps the seat and restarts the clock', () => {
    guest.hide();
    vi.advanceTimersByTime(9.5 * MIN);
    expect(guest.warnings()).toBe(1);
    guest.show();
    vi.advanceTimersByTime(MIN);
    guest.hide();
    vi.advanceTimersByTime(9 * MIN);
    expect(seated()).toBe(true);
    vi.advanceTimersByTime(3 * MIN);
    expect(guest.warnings()).toBe(2);
    expect(seated()).toBe(false);
  });

  it('a stale "hidden" stops counting once the tab stops reporting it', () => {
    guest.hide();
    vi.advanceTimersByTime(2 * MIN);
    guest.close();
    server.sockets.set('guest', { id: 'guest', connected: true, emit: vi.fn(), leave: vi.fn() } as unknown as Socket);
    vi.advanceTimersByTime(30 * MIN);
    expect(seated()).toBe(true);
  });

  it('gives a full minute after the warning even when the check itself ran late', () => {
    stopConnectionHealthCheck();
    guest.hide();
    vi.advanceTimersByTime(11 * MIN);
    startConnectionHealthCheck(server.io);
    vi.advanceTimersByTime(MIN);
    expect(guest.warnings()).toBe(1);
    expect(seated()).toBe(true);
    vi.advanceTimersByTime(MIN);
    expect(seated()).toBe(false);
  });

  it('a connection lost between the warning and the removal still gets its three minutes', () => {
    guest.hide();
    vi.advanceTimersByTime(10 * MIN - 10_000);
    expect(guest.warnings()).toBe(1);
    vi.advanceTimersByTime(15_000);
    if (!seated()) throw new Error('removed before the drop');
    guest.drop('ping timeout');
    vi.advanceTimersByTime(2.5 * MIN);
    expect(seated()).toBe(true);
    vi.advanceTimersByTime(MIN);
    expect(seated()).toBe(false);
  });

  it('a hidden tab that reconnects by itself gets the full ten minutes again', () => {
    guest.hide();
    vi.advanceTimersByTime(8 * MIN);
    guest.close();
    gsm.updateUserSocketId(ROOM, 'Guest', 'guest-2');
    guest = openTab(server.io, server.sockets, 'guest-2', { hidden: true });
    vi.advanceTimersByTime(8 * MIN);
    expect(guest.warnings()).toBe(0);
    expect(seated()).toBe(true);
  });

  it('a reconnect starts the clock again', () => {
    guest.hide();
    vi.advanceTimersByTime(8 * MIN);
    guest.close();
    gsm.updateUserSocketId(ROOM, 'Guest', 'guest-2');
    guest = openTab(server.io, server.sockets, 'guest-2');
    vi.advanceTimersByTime(5 * MIN);
    expect(seated()).toBe(true);
    expect(guest.warnings()).toBe(0);
  });

  describe('a phone, which drops its connection a few seconds after the app is left', () => {
    const switchApp = () => {
      guest.hide();
      vi.advanceTimersByTime(5_000);
      guest.drop('client namespace disconnect');
    };

    it('keeps the seat for nine minutes in a chat app', () => {
      switchApp();
      vi.advanceTimersByTime(9 * MIN);
      expect(seated()).toBe(true);
    });

    it('frees the seat, and records it, when nobody comes back', () => {
      switchApp();
      vi.advanceTimersByTime(11 * MIN);
      expect(seated()).toBe(false);
      const removed = capture.mock.calls.map(([c]) => c).filter((c) => c.event === 'mp_player_auto_removed');
      expect(removed).toHaveLength(1);
      expect(removed[0].properties.cause).toBe('tab_hidden');
    });

    it('a round that starts meanwhile does not shorten the hold', () => {
      switchApp();
      vi.advanceTimersByTime(3 * MIN);
      gsm.getGame(ROOM)!.gameState = 'in-progress';
      vi.advanceTimersByTime(6 * MIN);
      expect(seated()).toBe(true);
      vi.advanceTimersByTime(2 * MIN);
      expect(seated()).toBe(false);
    });

    it('closing the page frees the seat after three minutes', () => {
      guest.hide();
      guest.drop('transport close');
      vi.advanceTimersByTime(3 * MIN - 1_000);
      expect(seated()).toBe(true);
      vi.advanceTimersByTime(2_000);
      expect(seated()).toBe(false);
    });

    it('a lost connection on a visible page frees the seat after three minutes', () => {
      guest.drop('ping timeout');
      vi.advanceTimersByTime(3 * MIN - 1_000);
      expect(seated()).toBe(true);
      vi.advanceTimersByTime(2_000);
      expect(seated()).toBe(false);
    });
  });

  it('never removes the host or a bot', () => {
    guest.close();
    host.hide();
    gsm.addUserToGame(ROOM, 'Bot', 'bot-1');
    Object.assign(gsm.getGame(ROOM)!.users.Bot, { isBot: true });
    vi.advanceTimersByTime(30 * MIN);
    expect(Object.keys(gsm.getGame(ROOM)!.users)).toEqual(['Host', 'Bot']);
  });

  it('removes a seat restored after a server restart that nobody came back to', () => {
    guest.close();
    vi.advanceTimersByTime(12 * MIN);
    expect(seated()).toBe(false);
  });

  it('records the removal with time in the room and Ready, and no name, room code or guest id', () => {
    guest.hide();
    vi.advanceTimersByTime(12 * MIN);
    const calls = capture.mock.calls.map(([c]) => c);
    expect(calls.map((c) => c.event)).toEqual(['mp_player_auto_removed', 'growth:mp_player_auto_removed']);
    expect(calls[0].distinctId).toMatch(/^anonymous-/);
    expect(calls[0].properties).toMatchObject({ was_ready: false, $host: 'www.lexiclash.live' });
    expect(calls[0].properties.seconds_in_room).toBeGreaterThanOrEqual(600);
    const sent = JSON.stringify(calls);
    for (const secret of ['Guest', 'session-1', createHash('sha256').update('session-1').digest('hex'), ROOM]) expect(sent).not.toContain(secret);
  });
});
