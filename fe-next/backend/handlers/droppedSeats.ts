/**
 * Seats whose connection is gone: how long they are held, who frees them and what a late return gets back.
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
  addUserToGame,
  updateUserSocketId,
  updateHostSocketId,
  upgradeSpectatorToPlayer,
} from '../modules/gameStateManager.js';
import { broadcastToRoom, broadcastActiveRooms, getGameRoom, getSocketById, safeEmit } from '../utils/socketHelpers.js';
import { DROP_GRACE_MS, HOST_GRACE_MS, seatHeldUntil } from '../modules/presenceManager.js';
import { isInProgress } from '../utils/gameStateMachine.js';
import timerManager, { clearGameTimer } from '../utils/timerManager.js';
import { cleanupPlayerData } from '../utils/playerCleanup.js';
import { cleanupGameBots } from '../modules/botManager.js';
import { buildAutoRemovedEvent, buildMpDropEvent, buildHostLeftDropEvents } from '../utils/mpDropTelemetry.js';
import { captureEduServerEvents } from '../utils/educationTelemetry.js';
import { broadcastClassroomRoster } from './classroomRosterBroadcast.js';
import { getPostHogServer } from '@/lib/posthog';
import { notifyRivalLeft } from '../modules/rivalSocket.js';
import logger from '../utils/logger.js';

const ROUND_RECORDS = ['playerScores', 'playerWords', 'playerAchievements', 'playerWordDetails', 'playerCombos', 'playerWordsSet'] as const;

type Rooms = (cb: (gameCode: string, game: GameState) => void) => void;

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
  const now = Date.now();
  logger.info('SOCKET', `Player ${username} reconnection timeout - removing from game ${gameCode}`);
  timerManager.clearTimer(`reconnect:${gameCode}:${username}`);

  if (game.gameState === 'waiting' && !game.isClassroom) captureEduServerEvents([buildAutoRemovedEvent(game, username, now)]);
  try {
    // disconnectedAt, not now: the hold would otherwise inflate every durationSec and hide rage-quits.
    getPostHogServer()?.capture(buildMpDropEvent(game as unknown as Game, username, reason, user.disconnectedAt ?? now));
  } catch (telemetryErr) {
    logger.warn('SOCKET', `mp_player_dropped telemetry failed for ${username} in ${gameCode}: ${(telemetryErr as Error).message}`);
  }

  keepRoundRecords(game, username);
  notifyRivalLeft(gameCode, game, username);
  cleanupPlayerData(game, username);
  removeUserFromGame(gameCode, username);

  // Other dropped players may still be inside their own hold; cleanupEmptyRooms closes a room nobody returns to.
  const someoneMayReturn = Object.entries(game.users).some(([name, u]) => name !== username && u && !u.isBot);
  if (isRoomEmpty(gameCode) && !someoneMayReturn) {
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

/** Watchers of a full room could not be seated when the host dropped; by now an absent seat may be free. */
function seatSpectator(io: Server, gameCode: string, game: GameState): string | null {
  const watcher = Object.entries(game.spectators ?? {}).find(([, s]) => s?.socketId && getSocketById(io, s.socketId))?.[0];
  if (!watcher) return null;
  if (!upgradeSpectatorToPlayer(gameCode, watcher)) {
    freeLongestAbsentSeat(io, gameCode);
    if (!upgradeSpectatorToPlayer(gameCode, watcher)) return null;
  }
  return watcher;
}

/** The host did not come back: hand the room to a connected player, or close it. */
export function expireHost(io: Server, gameCode: string, mayClose = true): void {
  const game = getGame(gameCode);
  const username = game?.hostUsername;
  if (!game || !username) return;

  // Classroom, ranked and tournament rooms are bound to their host and close instead (audit 2026-05-10).
  const hostBound = game.isClassroom || game.isRanked || !!game.tournamentId;
  const nextHost = hostBound ? null : getNextEligibleHost(gameCode, username) ?? seatSpectator(io, gameCode, game);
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
      user && !user.isBot && !(user.socketId && getSocketById(io, user.socketId)) &&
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

/** A full room gives a new player the seat of whoever has been gone longest. */
export function freeLongestAbsentSeat(io: Server, gameCode: string): void {
  const game = getGame(gameCode);
  if (!game || game.isClassroom) return;
  const [longest] = Object.entries(game.users)
    .filter(([username, u]) => u.disconnected && !u.isBot && username !== game.hostUsername && Date.now() - (u.disconnectedAt ?? Date.now()) >= DROP_GRACE_MS)
    .sort(([, a], [, b]) => (a.disconnectedAt ?? 0) - (b.disconnectedAt ?? 0));
  if (longest) freeDroppedSeat(io, gameCode, longest[0], 'room_full');
}

/** One person, two tabs: when the seat's tab closes, an older one still in the room takes the seat back. */
export function moveSeatToOlderTab(io: Server, socket: Socket, game: GameState, gameCode: string, username: string): boolean {
  const user = game.users[username];
  if (!user || user.socketId !== socket.id) return false;
  const older = [...(user.olderSocketIds ?? [])].reverse()
    .map((id) => getSocketById(io, id))
    .find((s) => s && s.id !== socket.id && !s.data?.migrating && s.rooms?.has(getGameRoom(gameCode)));
  if (!older) return false;

  const wasHost = game.hostSocketId === socket.id;
  const { hiddenSince } = user;
  updateUserSocketId(gameCode, username, older.id);
  if (hiddenSince) user.hiddenSince = hiddenSince;
  if (wasHost) updateHostSocketId(gameCode, older.id);
  logger.info('SOCKET', `Seat of ${username} in ${gameCode} moved back to an older tab`);
  return true;
}

interface Identity { authUserId?: string | null; guestTokenHash?: string | null }

function keepRoundRecords(game: GameState, username: string): void {
  const { authUserId, guestTokenHash } = game.users[username];
  if (!isInProgress(game.gameState)) return;
  const records = Object.fromEntries(ROUND_RECORDS.map((key) => [key, game[key]?.[username]]));
  (game.leftMidRound ??= []).push({ username, authUserId, guestTokenHash, records });
}

/** Seat a returning player again with the score they left with. A name alone is no proof of who they are. */
export function reseatWithScore(
  socket: Socket, game: GameState, gameCode: string, username: string,
  who: Identity, seat: Parameters<typeof addUserToGame>[3],
): boolean {
  const isSame = (left: Identity) => (left.authUserId
    ? left.authUserId === who.authUserId
    : !!left.guestTokenHash && left.guestTokenHash === who.guestTokenHash);
  const left = game.leftMidRound?.find(isSame);
  if (!left || !isInProgress(game.gameState)) {
    // After a page reload a guest sends only a name: enough to be told, not to be given the score.
    const unproven = !who.authUserId && !who.guestTokenHash && game.leftMidRound?.some((l) => l.username === username);
    if (left || unproven) safeEmit(socket, 'seatExpired', {});
    return false;
  }
  game.leftMidRound = game.leftMidRound!.filter((l) => l !== left);
  const { records } = left;
  addUserToGame(gameCode, username, socket.id, seat);
  for (const key of ROUND_RECORDS) {
    if (records[key] !== undefined) (game[key] ??= {} as never)[username] = records[key] as never;
  }
  return true;
}
