/**
 * Who loses a seat in a waiting room. Real game state, presence handlers and health check; only the
 * wire is faked, and the fake client sends what hooks/usePresence.ts sends.
 */
import { vi } from 'vitest';
import type { Server, Socket } from 'socket.io';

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
import { registerPresenceHandlers, startConnectionHealthCheck, stopConnectionHealthCheck } from '../presenceHandler';
import { registerLobbyHandlers } from '../gameLobbyHandlers';
import { registerConnectionHandlers } from '../connectionHandler';

const ROOM = 'AWAY01';
const MIN = 60_000;
// The rate limiter outlives a test, so each one starts later than the last ended.
let clock = Date.UTC(2026, 11, 22);

function createServer() {
  const sockets = new Map<string, Socket>();
  const room = { emit: vi.fn() };
  const io = { sockets: { sockets }, to: () => ({ ...room, volatile: room }) } as unknown as Server;
  return { io, sockets };
}

/** A guest's tab. `hidden`/`focused`/`touching` are what the person is doing; tick() sends what the hook would. */
function openTab(io: Server, sockets: Map<string, Socket>, id: string, { oldApp = false } = {}) {
  const handlers: Record<string, (data?: unknown) => void> = {};
  const received: Array<{ event: string; data: unknown }> = [];
  const socket = {
    id, connected: true, rooms: new Set<string>(),
    on: (event: string, fn: (data?: unknown) => void) => { handlers[event] = fn; },
    emit: (event: string, data: unknown) => { received.push({ event, data }); },
    leave: vi.fn(),
  };
  sockets.set(id, socket as unknown as Socket);
  registerPresenceHandlers(io, socket as unknown as Socket);
  registerLobbyHandlers(io, socket as unknown as Socket);
  registerConnectionHandlers(io, socket as unknown as Socket);

  const tab = { hidden: false, focused: true, touching: true };
  const send = (event: string, data?: unknown) => handlers[event]?.(data);
  const beat = () => send('presenceHeartbeat', oldApp ? undefined : { hidden: tab.hidden });
  const report = () => send('presenceUpdate', {
    isWindowFocused: tab.focused, isActive: tab.touching && tab.focused, isIdle: !tab.touching || !tab.focused,
  });
  const timers = [setInterval(beat, 8_000), setInterval(() => { if (!tab.touching) report(); }, 5_000)];
  beat();
  return {
    hide() { tab.hidden = true; tab.focused = false; tab.touching = false; report(); beat(); },
    show() { tab.hidden = false; tab.focused = true; tab.touching = true; report(); beat(); },
    blur() { tab.focused = false; tab.touching = false; report(); },
    sitStill() { tab.touching = false; },
    ready() { send('lobbyReady', { ready: true }); },
    drop(reason: string) { this.close(); send('disconnect', reason); },
    close() { timers.forEach(clearInterval); socket.connected = false; sockets.delete(id); },
    warnings: () => received.filter((r) => r.event === 'afkWarning').length,
    kicked: () => received.filter((r) => r.event === 'kicked').map((r) => r.data),
  };
}

describe('waiting room: who is away', () => {
  let server: ReturnType<typeof createServer>;
  let guest: ReturnType<typeof openTab>;
  const seated = () => Object.keys(gsm.getGame(ROOM)?.users ?? {}).includes('Guest');

  beforeEach(() => {
    vi.useFakeTimers();
    capture.mockClear();
    vi.setSystemTime((clock += 120 * MIN));
    server = createServer();
    gsm.createGame(ROOM, { hostSocketId: 'host', hostUsername: 'Host', roomName: 'r', language: 'en' } as never);
    gsm.addUserToGame(ROOM, 'Host', 'host', { isHost: true });
    gsm.addUserToGame(ROOM, 'Guest', 'guest', { guestSessionId: 'session-1' });
    guest = openTab(server.io, server.sockets, 'guest');
    startConnectionHealthCheck(server.io);
  });

  afterEach(() => {
    guest.close();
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

  it('keeps a Ready player whose tab is hidden while they stay connected', () => {
    guest.ready();
    guest.hide();
    vi.advanceTimersByTime(30 * MIN);
    expect(seated()).toBe(true);
  });

  it('keeps everyone when the room returns to waiting after a long round', () => {
    gsm.getGame(ROOM)!.gameState = 'in-progress';
    vi.advanceTimersByTime(12 * MIN);
    gsm.getGame(ROOM)!.gameState = 'waiting';
    vi.advanceTimersByTime(MIN);
    expect(seated()).toBe(true);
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

    it('a round that starts meanwhile goes back to the two-minute reconnect time', () => {
      switchApp();
      vi.advanceTimersByTime(3 * MIN);
      gsm.getGame(ROOM)!.gameState = 'in-progress';
      vi.advanceTimersByTime(2 * MIN);
      expect(seated()).toBe(false);
    });

    it('closing the page frees the seat after the usual two minutes', () => {
      guest.hide();
      guest.drop('transport close');
      vi.advanceTimersByTime(2 * MIN + 1_000);
      expect(seated()).toBe(false);
    });

    it('a lost connection on a visible page keeps the usual two minutes', () => {
      guest.drop('ping timeout');
      vi.advanceTimersByTime(2 * MIN + 1_000);
      expect(seated()).toBe(false);
    });
  });

  it('never removes the host or a bot', () => {
    guest.close();
    const host = openTab(server.io, server.sockets, 'host');
    host.hide();
    gsm.addUserToGame(ROOM, 'Bot', 'bot-1');
    Object.assign(gsm.getGame(ROOM)!.users.Bot, { isBot: true });
    vi.advanceTimersByTime(30 * MIN);
    expect(Object.keys(gsm.getGame(ROOM)!.users)).toEqual(['Host', 'Bot']);
    host.close();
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
    for (const secret of ['Guest', 'session-1', ROOM]) expect(sent).not.toContain(secret);
  });
});
