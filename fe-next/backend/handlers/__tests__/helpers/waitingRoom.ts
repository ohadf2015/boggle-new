/** A room with a faked wire: real game state, join, presence, disconnect and lobby handlers behind it. */
import { vi } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { registerPresenceHandlers } from '../../presenceHandler';
import { registerLobbyHandlers } from '../../gameLobbyHandlers';
import { registerConnectionHandlers } from '../../connectionHandler';
import { registerKickHandler } from '../../kickHandler';
import { registerPlayerJoinHandlers } from '../../playerJoinHandler';
import { getGameBySocketId } from '../../../modules/gameStateManager';
import { getGameRoom } from '../../../utils/socketHelpers';

export interface Proof { guestTokenHash?: string; seatKey?: string; guestSessionId?: string; account?: string }

export function createServer() {
  const sockets = new Map<string, Socket>();
  const room = { emit: vi.fn() };
  const io = { sockets: { sockets }, to: () => ({ ...room, volatile: room }), emit: vi.fn() } as unknown as Server;
  return { io, sockets };
}

/** A guest's tab. `hidden`/`focused`/`touching` are what the person is doing; tick() sends what the hook would. */
export function openTab(io: Server, sockets: Map<string, Socket>, id: string, { oldApp = false, hidden = false } = {}) {
  const handlers: Record<string, (data?: unknown) => unknown> = {};
  const received: Array<{ event: string; data: unknown }> = [];
  const socket = {
    id, connected: true, rooms: new Set<string>(), data: {} as Record<string, unknown>, handshake: { address: '203.0.113.9', headers: {}, auth: {} },
    on: (event: string, fn: (data?: unknown) => unknown) => { handlers[event] = fn; },
    emit: (event: string, data: unknown) => { received.push({ event, data }); },
    join: (name: string) => { socket.rooms.add(name); },
    leave: (name: string) => { socket.rooms.delete(name); },
  };
  const seatedIn = getGameBySocketId(id);
  if (seatedIn) socket.join(getGameRoom(seatedIn));
  sockets.set(id, socket as unknown as Socket);
  registerPresenceHandlers(io, socket as unknown as Socket);
  registerLobbyHandlers(io, socket as unknown as Socket);
  registerConnectionHandlers(io, socket as unknown as Socket);
  registerPlayerJoinHandlers(io, socket as unknown as Socket);
  registerKickHandler(io, socket as unknown as Socket);

  const tab = { hidden, focused: !hidden, touching: !hidden };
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
    async join(gameCode: string, username: string, { account, ...guest }: Proof = {}) {
      if (account) socket.data.verifiedUserId = account;
      await send('join', { gameCode, username, ...guest });
      const refused = received.find((r) => r.event === 'error');
      if (refused) throw new Error(`join refused: ${JSON.stringify(refused.data)}`);
    },
    send,
    got: (event: string) => received.filter((r) => r.event === event).map((r) => r.data as Record<string, unknown>),
    all: () => received,
    ready() { send('lobbyReady', { ready: true }); },
    drop(reason: string) { this.close(); send('disconnect', reason); },
    close() { timers.forEach(clearInterval); socket.connected = false; sockets.delete(id); },
    warnings: () => received.filter((r) => r.event === 'afkWarning').length,
    kicked: () => received.filter((r) => r.event === 'kicked').map((r) => r.data),
  };
}
