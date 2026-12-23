/**
 * A host who signs up between rounds drops off twice, for the new handshake and the page reload,
 * or leaves for Google and comes back. Their role waits for them; if they stay away, it moves on.
 */
import type { Server, Socket } from 'socket.io';
import {
  getActiveRooms,
  getGame,
  getGameBySocketId,
  getGameUsers,
  getNextEligibleHost,
  getUsernameBySocketId,
  transferHost,
} from '../modules/gameStateManager.js';
import { broadcastActiveRooms, broadcastToRoom, getGameRoom } from '../utils/socketHelpers.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import { isSocketMigrating } from './shared.js';

export const SIGN_IN_HOLD_MS = 60_000;

/** Seats with the sign-up box open, and the timer that ends the hold once they drop. */
const signingIn = new Map<string, ReturnType<typeof setTimeout> | null>();

function seatOf(socketId: string): string | null {
  const gameCode = getGameBySocketId(socketId);
  const username = getUsernameBySocketId(socketId);
  return gameCode && username ? `${gameCode}:${username}` : null;
}

export function isSigningIn(socketId: string): boolean {
  const seat = seatOf(socketId);
  return !!seat && signingIn.has(seat);
}

function handOver(io: Server, gameCode: string, username: string): void {
  const game = getGame(gameCode);
  if (!game || game.hostUsername !== username || game.isClassroom || game.isRanked || game.tournamentId) return;
  if (game.hostSocketId && io.sockets.sockets.get(game.hostSocketId)?.connected) return;
  const newHost = getNextEligibleHost(gameCode, username);
  if (!newHost || !transferHost(gameCode, newHost).success) return;
  broadcastToRoom(io, getGameRoom(gameCode), 'hostTransferred', {
    previousHost: username,
    newHost,
    message: `${username} left. ${newHost} is now the host.`,
    i18nKey: 'multiplayerFlow.hostTransferredAnnouncement',
    i18nParams: { previousHost: username, newHost },
  });
  broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', { users: getGameUsers(gameCode) });
  broadcastActiveRooms(io, getActiveRooms());
}

export function registerSignInHoldHandlers(io: Server, socket: Socket): void {
  let mine: string | null = null;

  socket.on('signingIn', (data: { active?: boolean }) => {
    if (isSocketMigrating(socket) || !checkRateLimit(socket.id, 1)) return;
    if (data?.active) {
      mine = seatOf(socket.id);
      if (mine && !signingIn.has(mine)) signingIn.set(mine, null);
    } else if (mine && !signingIn.get(mine)) {
      signingIn.delete(mine);
      mine = null;
    }
  });

  socket.on('disconnect', () => {
    if (!mine || !signingIn.has(mine) || signingIn.get(mine)) return;
    const seat = mine;
    const split = seat.indexOf(':');
    const timer = setTimeout(() => {
      signingIn.delete(seat);
      handOver(io, seat.slice(0, split), seat.slice(split + 1));
    }, SIGN_IN_HOLD_MS);
    timer.unref?.();
    signingIn.set(seat, timer);
  });
}
