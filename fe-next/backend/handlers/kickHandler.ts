/**
 * Kick Handler
 * Allows host to kick players and auto-kicks inactive players
 */

import type { Server, Socket } from 'socket.io';

import {
  getGame,
  getGameBySocketId,
  getSocketIdByUsername,
  removeUserFromGame,
  getGameUsers,
  getActiveRooms,
  clearSocketMappingsForLeave,
} from '../modules/gameStateManager.js';

import {
  broadcastToRoom,
  broadcastActiveRooms,
  getGameRoom,
  safeEmit,
  getSocketById,
  leaveRoom,
} from '../utils/socketHelpers.js';

import { checkRateLimit } from '../utils/rateLimiter.js';
import { cleanupPlayerData } from '../utils/playerCleanup.js';
import gameStartCoordinator from '../utils/gameStartCoordinator.js';
import { startGameTimer } from '../services/gameLifecycle/gameTimer.js';
import { removePlayerFromClassroomGame } from '../modules/classroomGameManager.js';
import { broadcastClassroomRoster } from './classroomRosterBroadcast.js';
import logger from '../utils/logger.js';
import { notifyRivalLeft } from '../modules/rivalSocket.js';
import { AWAY_LIMIT_MS, hiddenForMs } from '../modules/presenceManager.js';
import { buildAutoRemovedEvent } from '../utils/mpDropTelemetry.js';
import { captureEduServerEvents } from '../utils/educationTelemetry.js';
import type { GameState } from '../modules/gameState/types.js';

const AFK_WARNING_BEFORE_KICK_MS = 60000;
// A seat restored after a server restart that no socket came back for.
const NO_CONNECTION_KICK_MS = 180000;

interface KickPlayerPayload {
  targetUsername: string;
}

/**
 * Core kick logic — used by both manual host kick and auto-kick
 */
function executeKick(
  io: Server,
  gameCode: string,
  targetUsername: string,
  reason: 'host' | 'inactive'
): void {
  const game = getGame(gameCode);
  if (!game) return;

  const targetSocketId = getSocketIdByUsername(gameCode, targetUsername);

  if (reason === 'inactive') {
    captureEduServerEvents([buildAutoRemovedEvent(game, targetUsername, Date.now())]);
  }

  // Notify target before removing
  if (targetSocketId) {
    const targetSocket = getSocketById(io, targetSocketId);
    if (targetSocket) {
      safeEmit(targetSocket, 'kicked', { reason });
      leaveRoom(targetSocket, getGameRoom(gameCode));
    }
    clearSocketMappingsForLeave(targetSocketId, gameCode, targetUsername);
  }

  // The coordinator has already cleared its countdown timeouts when it says startTimer, so we must start it.
  const coordResult = gameStartCoordinator.handlePlayerDisconnect(gameCode, targetUsername);
  if (coordResult && coordResult.startTimer) {
    startGameTimer(io, gameCode, game.gameDuration || game.timerSeconds || 180);
  }

  // Clean up player data and remove
  notifyRivalLeft(gameCode, game, targetUsername);
  cleanupPlayerData(game, targetUsername);
  const targetAuthUserId = game.users[targetUsername]?.authUserId ?? null;
  removeUserFromGame(gameCode, targetUsername);

  // An AFK kick is housekeeping, not a ban: a backgrounded phone must be able to rejoin.
  if (reason === 'host') {
    if (!game.kickedPlayers) game.kickedPlayers = new Set<string>();
    game.kickedPlayers.add(targetUsername);
  }

  // A host kick un-joins the student. The classroom roster outlives socket
  // drops, so without a fresh push the wall would keep a kicked guest as a
  // reconnecting joiner for the rest of the lesson.
  if (game.isClassroom && reason === 'host' && targetAuthUserId) {
    void removePlayerFromClassroomGame(gameCode, targetAuthUserId)
      .then(() => broadcastClassroomRoster(io, gameCode))
      .catch((error) => logger.error('KICK', `Failed to remove kicked student from classroom roster: ${(error as Error).message}`));
  } else if (game.isClassroom) {
    broadcastClassroomRoster(io, gameCode);
  }

  // Broadcast to room
  broadcastToRoom(io, getGameRoom(gameCode), 'playerKicked', {
    username: targetUsername,
    reason,
  });

  broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
    users: getGameUsers(gameCode),
  });

  broadcastActiveRooms(io, getActiveRooms());

  logger.info('KICK', `${targetUsername} kicked from ${gameCode} (reason: ${reason})`);
}

/**
 * Register kick-related socket event handlers
 */
function registerKickHandler(io: Server, socket: Socket): void {
  socket.on('kickPlayer', (data: KickPlayerPayload) => {
    if (!checkRateLimit(socket.id)) return;

    const { targetUsername } = data || {};
    if (!targetUsername) return;

    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) return;

    const game = getGame(gameCode);
    if (!game) return;

    // Host guard
    if (game.hostSocketId !== socket.id) return;

    // Cannot kick yourself
    if (targetUsername === game.hostUsername) return;

    // Target must exist in game
    if (!game.users[targetUsername]) return;

    executeKick(io, gameCode, targetUsername, 'host');
  });
}

/**
 * Free the seats of players who are gone from a waiting room, warning connected ones first.
 * Called from presenceHandler's health check interval.
 */
function removeAwayPlayers(io: Server, forEachGame: (cb: (gameCode: string, game: GameState) => void) => void): void {
  const now = Date.now();

  forEachGame((gameCode, game) => {
    if (game.gameState !== 'waiting' || game.isClassroom) return;

    for (const [username, user] of Object.entries(game.users || {})) {
      // A dropped socket has its own reconnect grace in connectionHandler.
      if (!user || user.isHost || user.isBot || user.disconnected) continue;

      const socketId = getSocketIdByUsername(gameCode, username);
      const socket = socketId ? getSocketById(io, socketId) : null;
      if (!socket) {
        if (now - (user.lastHeartbeatAt ?? now) > NO_CONNECTION_KICK_MS) executeKick(io, gameCode, username, 'inactive');
        continue;
      }

      const awayMs = hiddenForMs(user, !!game.playersReadyForNextGame?.[username]);
      if (awayMs < AWAY_LIMIT_MS - AFK_WARNING_BEFORE_KICK_MS) continue;

      if (!user.awayWarnedAt) {
        user.awayWarnedAt = now;
        safeEmit(socket, 'afkWarning', { secondsRemaining: AFK_WARNING_BEFORE_KICK_MS / 1000 });
      } else if (awayMs >= AWAY_LIMIT_MS && now - user.awayWarnedAt >= AFK_WARNING_BEFORE_KICK_MS) {
        executeKick(io, gameCode, username, 'inactive');
      }
    }
  });
}

export { registerKickHandler, executeKick, removeAwayPlayers };
