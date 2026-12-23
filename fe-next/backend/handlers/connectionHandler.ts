/**
 * Connection Handler
 * Handles disconnect events and connection cleanup
 */

import type { Server, Socket } from 'socket.io';
import type { Game, GameUser, ActiveRoom } from '@/shared/types';

import {
  getGame,
  getGameBySocketId,
  getUsernameBySocketId,
  removeUserFromGame,
  getGameUsers,
  getActiveRooms,
  deleteGame,
  isRoomEmpty,
  getNextEligibleHost,
  transferHost,
  upgradeSpectatorToPlayer,
  getGameSpectators,
} from '../modules/gameStateManager.js';

import {
  broadcastToRoom,
  broadcastActiveRooms,
  getGameRoom,
} from '../utils/socketHelpers.js';

import { cancelAutoStartCountdown } from '../modules/lobbyAutoStart.js';
import timerManager, { clearGameTimer } from '../utils/timerManager.js';
import { resetRateLimit } from '../utils/rateLimiter.js';
import { cleanupGameBots } from '../modules/botManager.js';
import gameStartCoordinator from '../utils/gameStartCoordinator.js';
import { startGameTimer } from '../services/gameLifecycle/gameTimer.js';
import { HOST_GRACE_MS, holdDroppedSeat, seatHeldUntil } from '../modules/presenceManager.js';
import { expireHost, freeDroppedSeat } from './droppedSeats.js';
import { wasRecentAdWatcher } from './lobbyAdGateHandler.js';
import logger from '../utils/logger.js';

let serverStopping = false;

/** Every page drops at once on a planned restart. Handing over a room for each of them leaves the host role with whoever dropped last. */
export function keepRoomsThroughRestart(): void {
  serverStopping = true;
}

/**
 * Register connection-related socket event handlers
 * @param io - Socket.IO server instance
 * @param socket - Socket.IO socket instance
 */
function registerConnectionHandlers(io: Server, socket: Socket): void {

  // Handle disconnect
  socket.on('disconnect', (reason: string) => {
    if (serverStopping) return;

    // Clean up migration timeout if set (prevents timer accumulation)
    if (socket.data?.migrationTimeout) {
      clearTimeout(socket.data.migrationTimeout);
      delete socket.data.migrationTimeout;
    }

    // Skip if this socket was migrating (multi-tab scenario)
    if (socket.data && socket.data.migrating) {
      logger.debug('SOCKET', `Socket ${socket.id} disconnect skipped (was migrating)`);
      return;
    }

    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);

    // Ping timeout is the most common cause of mid-game disconnections
    // (mobile sleep, network switch, poor WiFi). Log at warn for visibility.
    if (reason === 'ping timeout') {
      logger.warn('SOCKET', `Socket ${socket.id} ping timeout${gameCode ? ` in game ${gameCode} (user: ${username})` : ''} — client didn't respond within pingTimeout`);
    } else {
      logger.info('SOCKET', `Socket ${socket.id} disconnected (reason: ${reason})${gameCode ? ` from game ${gameCode}` : ''}`);
    }

    // Clean up rate limiting
    resetRateLimit(socket.id);

    if (!gameCode) return;

    const game = getGame(gameCode);
    if (!game) return;

    // Check if this is the host disconnecting
    // Type assertion needed: GameState and Game have slightly different type definitions
    if (game.hostSocketId === socket.id) {
      handleHostDisconnect(io, socket, game as unknown as Game, gameCode, username || 'Unknown', reason);
    } else if (username) {
      handlePlayerDisconnect(io, socket, game as unknown as Game, gameCode, username, reason);
    }
  });
}

/**
 * Handle host disconnection
 * Attempts to transfer host to another player, only closes room if no eligible players
 */
function handleHostDisconnect(io: Server, socket: Socket, game: Game, gameCode: string, username: string, _reason: string): void {
  logger.info('SOCKET', `Host (${username}) disconnected from game ${gameCode}`);

  // Clear any existing host reconnection timeout to prevent double-fire.
  // Note: hostManager.transferHost() also clears this timer on successful
  // transfer mid-grace — both calls are intentional, covering different
  // lifecycle points (this one kills a prior-flap timer; that one cancels
  // the timer this handler is about to schedule).
  timerManager.clearTimer(`hostReconnect:${gameCode}`);

  // Notify game start coordinator so ack sequence adjusts for the missing player
  const hostCoordResult = gameStartCoordinator.handlePlayerDisconnect(gameCode, username);
  if (hostCoordResult && hostCoordResult.startTimer) {
    startGameTimer(io, gameCode, game.gameDuration || game.timerSeconds || 180);
  }

  // Mark host as disconnected BEFORE checking if room is empty
  // This ensures isRoomEmpty correctly counts the disconnecting host as inactive
  if (game.users[username]) holdDroppedSeat(game.users[username], game.isClassroom === true);

  // NOTE: previously we deleted the room immediately when the host was the
  // last active user (`isRoomEmpty(gameCode)`). That made backgrounding Chrome
  // / locking the phone instantly destroy the room — even though the user
  // never explicitly closed it. Now we always fall through to the grace-period
  // path: getNextEligibleHost will return null for solo rooms, so the existing
  // grace-timer block schedules a delayed close, giving the host a chance to
  // reconnect within HOST_GRACE_MS.

  // Audit T4/T5/T6 (2026-05-10): three modes must NOT auto-transfer host —
  //   - classroom: prevents student silent-promotion to teacher authority
  //   - tournament: tournamentManager state is host-bound, won't reconcile
  //   - ranked: MMR / match outcome is tied to the original host's session
  // For all three, skip the transfer loop and let the grace-period path run.
  // The original host can still reclaim host on reconnect.
  //
  // Ad-watchers get the same treatment: a fullscreen ad (the between-games
  // interstitial, a mid-round rewarded) can kill the socket for seconds. An
  // instant transfer then let the new host start the next round without them —
  // the "ad between games → disconnected" report. Hold the seat on the grace
  // path; if they never return, the grace-expiry transfer below still runs.
  const hostDroppedMidAd = wasRecentAdWatcher(socket.id);
  const allowAutoTransfer = !game.isClassroom && !game.isRanked && !game.tournamentId && !hostDroppedMidAd;

  // Try to find a new host from remaining connected players.
  // Retry up to 3 distinct candidates in case any of them disconnect between
  // selection and transfer (or transferHost fails for race-condition reasons).
  // Audit T1 (2026-05-10): pass a growing exclude-list so attempts 2/3 select
  // a DIFFERENT candidate; previously the duplicate-check would short-circuit
  // the loop because getNextEligibleHost only knew to exclude the leaving host.
  let hostTransferred = false;
  const triedCandidates: string[] = [];
  const MAX_HOST_TRANSFER_ATTEMPTS = allowAutoTransfer ? 3 : 0;
  for (let attempt = 0; attempt < MAX_HOST_TRANSFER_ATTEMPTS; attempt++) {
    const nextHost = getNextEligibleHost(gameCode, [username, ...triedCandidates]);
    if (!nextHost) break;
    triedCandidates.push(nextHost);

    const transferResult = transferHost(gameCode, nextHost);
    if (transferResult.success) {
      logger.info('SOCKET', `Host transferred in game ${gameCode}: ${username} -> ${nextHost}`);

      broadcastToRoom(io, getGameRoom(gameCode), 'hostTransferred', {
        previousHost: username,
        newHost: nextHost,
        message: `${username} left. ${nextHost} is now the host.`,
        i18nKey: 'multiplayerFlow.hostTransferredAnnouncement',
        i18nParams: { previousHost: username, newHost: nextHost }
      });

      broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
        users: getGameUsers(gameCode) as GameUser[]
      });

      broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
      hostTransferred = true;
      break;
    } else {
      logger.warn('SOCKET', `Failed to transfer host in game ${gameCode} to ${nextHost}: ${transferResult.error}, retrying...`);
    }
  }

  if (hostTransferred) return;

  // Audit T2 (2026-05-10): no eligible USER, but a spectator might be willing.
  // Promote first available spectator (subject to same mode guards as the user
  // transfer). Common in invite-link rooms where late joiners hit
  // MAX_PLAYERS_PER_ROOM and silently land in the spectator slot.
  if (allowAutoTransfer) {
    const spectators = getGameSpectators(gameCode) || [];
    for (const spectator of spectators) {
      const specName = spectator.username;
      if (!specName) continue;
      const upgraded = upgradeSpectatorToPlayer(gameCode, specName);
      if (!upgraded) continue;
      const transferResult = transferHost(gameCode, specName);
      if (transferResult.success) {
        logger.info('SOCKET', `Spectator ${specName} promoted to host in game ${gameCode}`);
        broadcastToRoom(io, getGameRoom(gameCode), 'hostTransferred', {
          previousHost: username,
          newHost: specName,
          message: `${username} left. ${specName} is now the host.`,
          i18nKey: 'multiplayerFlow.hostTransferredAnnouncement',
          i18nParams: { previousHost: username, newHost: specName }
        });
        broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
          users: getGameUsers(gameCode) as GameUser[]
        });
        broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
        return;
      }
      // upgrade succeeded but transfer didn't — leave them as a regular user
      // (better than rolling back) and continue trying next spectator.
      logger.warn('SOCKET', `Spectator ${specName} upgraded but transferHost failed: ${transferResult.error}`);
    }
  }

  // No eligible player found for host transfer - use grace period before closing
  logger.info('SOCKET', `No eligible host found for game ${gameCode}, starting grace period`);

  // Notify players that host disconnected
  broadcastToRoom(io, getGameRoom(gameCode), 'hostDisconnected', {
    message: 'Host disconnected. Waiting for reconnection...',
    gracePeriodMs: HOST_GRACE_MS,
    i18nKey: 'playerView.hostDisconnected',
    i18nParams: { host: username }
  });

  // Start grace period for host reconnection
  timerManager.setTimeout(`hostReconnect:${gameCode}`, () => {
    try {
      // Only if the host is still gone (socket hasn't changed)
      if (getGame(gameCode)?.hostSocketId === socket.id) expireHost(io, gameCode);
    } catch (error: unknown) {
      logger.error('SOCKET', `Error in host reconnection timeout for ${gameCode}: ${(error as Error).message}`);
    }
  }, HOST_GRACE_MS);

  logger.debug('SOCKET', `Started ${HOST_GRACE_MS}ms reconnection timer for host in game ${gameCode}`);
}

/**
 * Handle player disconnection
 */
function handlePlayerDisconnect(io: Server, _socket: Socket, game: Game, gameCode: string, username: string, reason: string): void {
  // The seat may already live on a newer socket (the phone re-joined); the old socket's late
  // disconnect says nothing about the live one and must not mark the seat dropped.
  const seatSocketId = game.users?.[username]?.socketId;
  if (seatSocketId && seatSocketId !== _socket.id) {
    logger.debug('SOCKET', `Ignoring stale disconnect of ${_socket.id} for ${username} in ${gameCode} (seat is on ${seatSocketId})`);
    return;
  }

  logger.info('SOCKET', `Player ${username} disconnected from game ${gameCode}`);

  // Roster changed mid-lobby — cancel any in-flight auto-start countdown so it
  // doesn't fire against a stale ready-set. No-op when nothing is counting.
  if (game.gameState === 'waiting') {
    cancelAutoStartCountdown(gameCode, () =>
      broadcastToRoom(io, getGameRoom(gameCode), 'lobbyAutoStartCancelled', {})
    );
  }

  // Check if user is a bot (bots don't have reconnection handling)
  const userData = game.users?.[username];
  if (userData?.isBot) {
    // Remove bot immediately
    removeUserFromGame(gameCode, username);

    // Check if room is now empty and close it immediately
    if (isRoomEmpty(gameCode)) {
      logger.info('SOCKET', `Room ${gameCode} is empty after bot ${username} removed - closing immediately`);
      clearGameTimer(gameCode);
      cleanupGameBots(gameCode);
      deleteGame(gameCode);
      broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
      return;
    }

    broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
      users: getGameUsers(gameCode) as GameUser[]
    });
    return;
  }

  // Notify game start coordinator so ack sequence adjusts for the missing player
  const playerCoordResult = gameStartCoordinator.handlePlayerDisconnect(gameCode, username);
  if (playerCoordResult && playerCoordResult.startTimer) {
    startGameTimer(io, gameCode, game.gameDuration || game.timerSeconds || 180);
  }

  // Mark user as disconnected but don't remove yet (allow reconnection)
  if (userData) {
    holdDroppedSeat(userData, game.isClassroom === true);

    // NOTE: previously we deleted the room immediately when this was the last
    // active player (`isRoomEmpty(gameCode)`). That defeated the reconnection
    // grace — a transient mobile disconnect destroyed the room, so the
    // reconnecting socket hit GAME_NOT_FOUND ("room closed/inactive"). The host
    // path already grace-closes (see handleHostDisconnect); mirror it here.
    // Always arm the grace timer below; its expiry removes the player and
    // deletes the room only if it is STILL empty. Explicit `leaveRoom` (the
    // user pressed Exit) keeps its immediate teardown in playerJoinHandler —
    // that's an intentional exit, not a transient drop.
    if (isRoomEmpty(gameCode)) {
      // Drop it from the lobby's joinable list right away (getActiveRooms
      // excludes empty rooms) so nobody taps a room with nobody in it.
      broadcastActiveRooms(io, getActiveRooms() as unknown as ActiveRoom[]);
    } else {
      // Room still has active players - notify them someone dropped.
      broadcastToRoom(io, getGameRoom(gameCode), 'playerDisconnected', {
        username,
        message: `${username} disconnected. Waiting for reconnection...`
      });
      // The lobby counts heads from updateUsers; without it a dropped phone stays "joined" for the whole grace.
      if (game.gameState === 'waiting') {
        broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
          users: getGameUsers(gameCode) as GameUser[]
        });
      }
    }

    // The health check frees the seat if this timer is lost (round reset, server restart).
    const holdMs = seatHeldUntil(userData, game.isClassroom === true) - Date.now();
    timerManager.setTimeout(`reconnect:${gameCode}:${username}`, () => {
      try {
        if (getGame(gameCode)?.users?.[username]?.disconnected) freeDroppedSeat(io, gameCode, username, reason);
      } catch (error: unknown) {
        logger.error('SOCKET', `Error in player reconnection timeout for ${username} in ${gameCode}: ${(error as Error).message}`);
      }
    }, holdMs);

    logger.debug('SOCKET', `Started ${holdMs}ms reconnection timer for ${username} in game ${gameCode}`);
  }
}

export { registerConnectionHandlers };
