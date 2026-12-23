/**
 * Leaving a room and a spectator taking a free seat. Registered by
 * registerPlayerJoinHandlers; moved out of playerJoinHandler unchanged.
 */

import type { Server, Socket } from 'socket.io';

import {
  getGame,
  getGameBySocketId,
  getUsernameBySocketId,
  getGameUsers,
  getGameSpectators,
  getPublicSpectators,
  upgradeSpectatorToPlayer,
} from '../modules/gameStateManager.js';

import {
  broadcastToRoom,
  getGameRoom,
  joinRoom,
  leaveRoom,
  LOBBY_ROOM,
} from '../utils/socketHelpers.js';

import { emitError, ErrorCodes } from '../utils/errorHandler.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import logger from '../utils/logger.js';
import { MAX_PLAYERS_PER_ROOM, MAX_CLASSROOM_PLAYERS_PER_ROOM } from '../utils/consts.js';
import { isInProgress } from '../utils/gameStateMachine.js';
import { handleLateJoin } from './playerReconnectHandler';
import { ensurePlayerState } from './playerDataInit';
import { leaveSeat } from './leaveSeat.js';
import { emitClassroomContext } from '../modules/classroomGameContext.js';

interface LeaveRoomPayload {
  gameCode: string;
  username: string;
}

interface UpgradeToPlayerPayload {
  gameCode: string;
}

export function registerPlayerRoomExitHandlers(io: Server, socket: Socket, cancelJoin?: (gameCode: string) => void): void {
  // Handle leave room
  socket.on('leaveRoom', ({ gameCode }: LeaveRoomPayload) => {
    // Stop can arrive while a slow join is still running; its seat would belong to nobody.
    cancelJoin?.(gameCode);
    // Light RL: each leave does state mutation + broadcast. Spam → repeated
    // updateUsers fanouts to all lobby clients.
    if (!checkRateLimit(socket.id)) return;
    // Only the connection on a seat can give it up: naming someone else would remove them and pass on the host role.
    const game = getGame(gameCode);
    if (!game) return;
    const username = getGameBySocketId(socket.id) === gameCode ? getUsernameBySocketId(socket.id) : null;
    if (!username || game.users[username]?.socketId !== socket.id) return;

    leaveSeat(io, gameCode, game, username, socket.id, () => {
      leaveRoom(socket, getGameRoom(gameCode));
      joinRoom(socket, LOBBY_ROOM); // Rejoin lobby to receive room list updates
      socket.emit('leftRoom', { success: true });
    });
  });

  // Handle spectator upgrade to player
  socket.on('upgradeToPlayer', ({ gameCode }: UpgradeToPlayerPayload) => {
    if (!checkRateLimit(socket.id)) return;
    if (!gameCode) return;

    const game = getGame(gameCode);
    if (!game) {
      emitError(socket, ErrorCodes.GAME_NOT_FOUND);
      return;
    }

    // Find spectator by socket ID
    const spectators = getGameSpectators(gameCode);
    const spectator = spectators.find(s => s.socketId === socket.id);

    if (!spectator) {
      emitError(socket, ErrorCodes.AUTH_FORBIDDEN, { message: 'You are not a spectator in this game' });
      return;
    }

    const username = spectator.username;

    // Check if room has space (classroom rooms seat the whole roster; see playerJoinHandler)
    const seatCap = game.isClassroom ? MAX_CLASSROOM_PLAYERS_PER_ROOM : MAX_PLAYERS_PER_ROOM;
    if (Object.keys(game.users).length >= seatCap) {
      emitError(socket, ErrorCodes.GAME_FULL, { message: 'Room is still full. Please wait for a slot to open.' });
      return;
    }

    // Only allow upgrade during waiting or in-progress states
    // Prevent upgrades during 'finished' or 'validating' which could corrupt results
    const isLateJoin = isInProgress(game.gameState);
    if (game.gameState !== 'waiting' && !isLateJoin) {
      emitError(socket, ErrorCodes.GAME_CLOSED, { message: 'Cannot join while game is ending. Wait for the next round.' });
      return;
    }

    // Upgrade spectator to player
    const success = upgradeSpectatorToPlayer(gameCode, username);

    if (!success) {
      emitError(socket, ErrorCodes.INTERNAL_ERROR, { message: 'Failed to join game' });
      return;
    }

    logger.info('SOCKET', `Spectator ${username} upgraded to player in game ${gameCode}`);

    socket.emit('spectatorUpgraded', {
      success: true,
      username,
      users: getGameUsers(gameCode),
      isHost: false,
      lateJoin: isLateJoin
    });
    if (game.isClassroom) {
      void emitClassroomContext(socket, gameCode, ((socket.data as Record<string, unknown>)?.verifiedUserId as string) || undefined);
    }

    // If game is in progress, initialize player data and send current state
    if (isLateJoin) {
      const currentGame = getGame(gameCode);
      if (currentGame) {
        ensurePlayerState(currentGame, username);
      }
      handleLateJoin(socket, game, gameCode, username);
    }

    // Broadcast updates to room
    broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
      users: getGameUsers(gameCode)
    });
    broadcastToRoom(io, getGameRoom(gameCode), 'spectatorList', {
      spectators: getPublicSpectators(gameCode)
    });
  });
}
