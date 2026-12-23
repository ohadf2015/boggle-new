/**
 * A host who signs up between rounds drops off twice, for the new handshake and the page reload,
 * or leaves for Google and comes back. Their role waits for them; if they stay away, it moves on.
 * A guest's seat waits longer, and goes only to an account whose sign-up started from that seat.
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
export const SIGN_UP_RETURN_MS = 180_000;

interface SignIn { droppedAt: number | null; timers: ReturnType<typeof setTimeout>[] }

/** Seats with the sign-up box open, and for a while after they drop with it open. */
const signingIn = new Map<string, SignIn>();

function forget(seat: string): void {
  signingIn.get(seat)?.timers.forEach(clearTimeout);
  signingIn.delete(seat);
}

function seatOf(socketId: string): string | null {
  const gameCode = getGameBySocketId(socketId);
  const username = getUsernameBySocketId(socketId);
  return gameCode && username ? `${gameCode}:${username}` : null;
}

export function isSigningIn(socketId: string): boolean {
  const seat = seatOf(socketId);
  const entry = seat ? signingIn.get(seat) : undefined;
  return !!entry && (entry.droppedAt === null || Date.now() - entry.droppedAt < SIGN_IN_HOLD_MS);
}

/** Someone began to sign up from this seat, not merely on the same device. */
export function signUpStartedFrom(gameCode: string, username: string): boolean {
  return signingIn.has(`${gameCode}:${username}`);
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
      if (!mine) return;
      forget(mine);
      signingIn.set(mine, { droppedAt: null, timers: [] });
    } else if (mine) {
      forget(mine);
      mine = null;
    }
  });

  socket.on('disconnect', () => {
    const entry = mine ? signingIn.get(mine) : undefined;
    if (!mine || !entry || entry.droppedAt !== null) return;
    const seat = mine;
    const split = seat.indexOf(':');
    entry.droppedAt = Date.now();
    entry.timers = [
      setTimeout(() => handOver(io, seat.slice(0, split), seat.slice(split + 1)), SIGN_IN_HOLD_MS),
      setTimeout(() => forget(seat), SIGN_UP_RETURN_MS),
    ];
    entry.timers.forEach((timer) => timer.unref?.());
  });
}
