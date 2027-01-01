/**
 * Seats whose connection is gone: how long they are held and who frees them.
 */

import type { Server, Socket } from 'socket.io';
import type { Game, GameUser, ActiveRoom } from '@/shared/types';
import type { GameState } from '../modules/gameState/types.js';

import {
  getGame,
  removeUserFromGame,
  getGameUsers,
  getActiveRooms,
  deleteGame,
  isRoomEmpty,
  getNextEligibleHost,
  transferHost,
  getGameBySocketId,
} from '../modules/gameStateManager.js';
import { broadcastToRoom, broadcastActiveRooms, getGameRoom } from '../utils/socketHelpers.js';
import { HOST_GRACE_MS, seatHeldUntil } from '../modules/presenceManager.js';
import timerManager, { clearGameTimer } from '../utils/timerManager.js';
import { cleanupPlayerData } from '../utils/playerCleanup.js';
import { cleanupGameBots } from '../modules/botManager.js';
import { buildMpDropEvent, buildHostLeftDropEvents } from '../utils/mpDropTelemetry.js';
import { broadcastClassroomRoster } from './classroomRosterBroadcast.js';
import { getPostHogServer } from '@/lib/posthog';
import { notifyRivalLeft } from '../modules/rivalSocket.js';
import { provesGuestSeat } from '../modules/seatKey.js';
import logger from '../utils/logger.js';

type Rooms = (cb: (gameCode: string, game: GameState) => void) => void;

/** A live connection counts only for the room it is in now: the same tab may have moved on to another one. */
export function isConnectedTo(io: Server, gameCode: string, socketId: string | null | undefined): boolean {
  if (!socketId || !io.sockets.sockets.get(socketId)?.rooms.has(getGameRoom(gameCode))) return false;
  // Spectators have no seat mapping.
  return (getGameBySocketId(socketId) ?? gameCode) === gameCode;
}

/** People whose seat is still held keep the room open. */
export function someoneMayReturn(game: GameState | null | undefined, leaving: string): boolean {
  return Object.entries(game?.users ?? {}).some(([name, user]) => name !== leaving && user && !user.isBot);
}

/** An account's seat as the room has it now: the remembered connection keeps the name and role it joined with. */
export function accountSeat(game: GameState | null | undefined, authUserId: string, rememberedName: string): { username: string; isHost: boolean } {
  const username = Object.keys(game?.users ?? {}).find((name) => game!.users[name]?.authUserId === authUserId) ?? rememberedName;
  return { username, isHost: game?.hostUsername === username };
}

interface SeatClaim {
  authUserId?: string;
  guestTokenHash?: string;
  seatKeyHash?: string | null;
  socketId: string;
  now: number;
}

export function provesSeat(io: Server, game: GameState, username: string, claim: SeatClaim): boolean {
  const seat = game.users[username];
  const reserved = seat.socketId !== claim.socketId && (username === game.hostUsername || isConnectedTo(io, game.gameCode, seat.socketId));
  return provesGuestSeat(seat, claim, { now: claim.now, reserved });
}

/** Whether the seat goes back to whoever asks for it. A name alone would hand over its score and host controls. */
export function ownsSeat(io: Server, game: GameState, username: string, claim: SeatClaim): boolean {
  const seat = game.users[username];
  if (!seat || seat.isBot) return false;
  if (seat.authUserId) return seat.authUserId === claim.authUserId;
  if (provesSeat(io, game, username, claim)) return true;
  if (seat.seatKeyHash || isConnectedTo(io, game.gameCode, seat.socketId)) return false;
  // No joinedAt: stored before this release, whose pages rejoin with a bare name. Remove once this release has run for a day.
  if (!seat.joinedAt) return !(seat.guestTokenHash && claim.guestTokenHash);
  return !seat.guestTokenHash && username !== game.hostUsername;
}

/** One page has one seat: a page that first joined with only its name got a new one, which goes once it proves its own. */
export function dropOtherSeat(socket: Socket, game: GameState, gameCode: string, username: string): void {
  const other = Object.keys(game.users).find((name) => name !== username && game.users[name].socketId === socket.id);
  if (!other || other === game.hostUsername) return;
  cleanupPlayerData(game, other);
  removeUserFromGame(gameCode, other);
}

function closeRoom(io: Server, gameCode: string): void {
  clearGameTimer(gameCode);
  cleanupGameBots(gameCode);
  deleteGame(gameCode);
  broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
}

/** Remove a player who did not come back in time. */
export function freeDroppedSeat(io: Server, gameCode: string, username: string, reason: string): void {
  const game = getGame(gameCode);
  const user = game?.users?.[username];
  if (!game || !user) return;
  logger.info('SOCKET', `Player ${username} reconnection timeout - removing from game ${gameCode}`);
  timerManager.clearTimer(`reconnect:${gameCode}:${username}`);

  try {
    // disconnectedAt, not now: the hold would otherwise inflate every durationSec and hide rage-quits.
    getPostHogServer()?.capture(buildMpDropEvent(game as unknown as Game, username, reason, user.disconnectedAt ?? Date.now()));
  } catch (telemetryErr) {
    logger.warn('SOCKET', `mp_player_dropped telemetry failed for ${username} in ${gameCode}: ${(telemetryErr as Error).message}`);
  }

  notifyRivalLeft(gameCode, game, username);
  cleanupPlayerData(game, username);
  removeUserFromGame(gameCode, username);

  // Other dropped players may still be inside their own hold; cleanupEmptyRooms closes a room nobody returns to.
  if (isRoomEmpty(gameCode) && !someoneMayReturn(game, username)) {
    logger.info('SOCKET', `Room ${gameCode} is empty after ${username} timeout - closing immediately`);
    closeRoom(io, gameCode);
    return;
  }

  broadcastToRoom(io, getGameRoom(gameCode), 'playerLeft', {
    username,
    message: `${username} did not reconnect and was removed.`
  });
  broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', { users: getGameUsers(gameCode) as GameUser[] });
  if (game.isClassroom) broadcastClassroomRoster(io, gameCode);
  broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
}

/** The host did not come back: hand the room to a connected player, or close it. */
export function expireHost(io: Server, gameCode: string, mayClose = true): void {
  const game = getGame(gameCode);
  const username = game?.hostUsername;
  if (!game || !username) return;

  // Classroom, ranked and tournament rooms are bound to their host and close instead (audit 2026-05-10).
  const hostBound = game.isClassroom || game.isRanked || !!game.tournamentId;
  const nextHost = hostBound ? null : getNextEligibleHost(gameCode, username);
  if (nextHost && transferHost(gameCode, nextHost).success) {
    broadcastToRoom(io, getGameRoom(gameCode), 'hostTransferred', {
      previousHost: username,
      newHost: nextHost,
      message: `${username} did not reconnect. ${nextHost} is now the host.`,
      i18nKey: 'multiplayerFlow.hostTransferredAfterGrace',
      i18nParams: { previousHost: username, newHost: nextHost }
    });
    broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', { users: getGameUsers(gameCode) as GameUser[] });
    broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
    return;
  }
  if (!mayClose) return;

  logger.info('SOCKET', `Host reconnection timeout for game ${gameCode} - closing room`);
  try {
    // Before deleteGame: everyone left is removed here, and their own disconnects will find no game.
    const ph = getPostHogServer();
    if (ph) for (const drop of buildHostLeftDropEvents(game as unknown as Game, Date.now())) ph.capture(drop);
  } catch (telemetryErr) {
    logger.warn('SOCKET', `host_left telemetry failed for ${gameCode}: ${(telemetryErr as Error).message}`);
  }
  broadcastToRoom(io, getGameRoom(gameCode), 'hostLeftRoomClosing', {
    message: 'Host did not reconnect. Room is closing.',
    i18nKey: 'multiplayerFlow.hostLeftReason.graceExpired',
    i18nParams: { host: username },
    reason: 'grace_expired'
  });
  closeRoom(io, gameCode);
}

/** Catches seats without a timer: a round reset clears timers, and a server restart forgets them. */
export function releaseExpiredSeats(io: Server, forEachGame: Rooms): void {
  const now = Date.now();
  forEachGame((gameCode, game) => {
    const gone = Object.entries(game.users || {}).filter(([, user]) =>
      user && !user.isBot && !isConnectedTo(io, gameCode, user.socketId) &&
      // A classroom may list students who have no connection of their own.
      (!game.isClassroom || user.disconnected || user.heldUntil));

    for (const [username, user] of gone) {
      const heldUntil = seatHeldUntil(user, game.isClassroom);
      if (username !== game.hostUsername) {
        if (now >= heldUntil) freeDroppedSeat(io, gameCode, username, 'no_connection');
      } else if (!timerManager.hasTimer(`hostReconnect:${gameCode}`) && now >= (user.disconnectedAt ?? user.lastHeartbeatAt ?? now) + HOST_GRACE_MS) {
        expireHost(io, gameCode, now >= heldUntil);
      }
    }
  });
}
