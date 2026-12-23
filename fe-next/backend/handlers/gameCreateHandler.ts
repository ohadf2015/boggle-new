/**
 * createGame socket handler: room creation, host seat, and moving an authed
 * user off the room they were already in.
 */

import type { Server, Socket } from 'socket.io';
import type { Language, Avatar, RoomVisibility } from '@/shared/types';
import {
  gameExists,
  createGame,
  addUserToGame,
  getGameUsers,
  getActiveRooms,
  getAuthUserConnection,
  getGame,
  deleteGame,
  removeUserFromGame,
  isRoomEmpty,
} from '../modules/gameStateManager.js';
import {
  joinRoom,
  getGameRoom,
  leaveRoom,
  LOBBY_ROOM,
  broadcastActiveRooms,
  broadcastToRoom,
  safeEmit,
  getSocketById,
  disconnectSocket,
} from '../utils/socketHelpers.js';
import { announceClassroomRoomOpened } from './classroomMissingRoom.js';
import { announceClassroomMove } from './classroomGameMove';
import { someoneMayReturn } from './droppedSeats.js';
import { emitError, ErrorCodes } from '../utils/errorHandler.js';
import { checkRateLimit, getIpFromSocket } from '../utils/rateLimiter.js';
import { isBlocked } from '../modules/blockListManager.js';
import { checkSocketRateLimit } from '../middleware/rateLimiterRedis.js';
import { clearGameTimer } from '../utils/timerManager.js';
import { saveGameState } from '../redisClient.js';
import { inc, ensureGame } from '../utils/metrics.js';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';
import { ensureLanguageLoaded } from '../dictionary.js';
import { classroomRoomLanguage } from '../modules/classroomRoomLanguage.js';
import logger from '../utils/logger.js';
import { getAuthUserId } from '../utils/socialHelpers.js';
import { isRankedMatchmakingEnabled, type RankedMatchTicket, isRankedMatchTicketValid } from '../config/rankedMatchmaking.js';
import { tryReclaimClassroomHostSeat } from './classroomGameHostReclaim';
import { inClassroomElsewhere } from './classroomHostElsewhere';
import { parkSameConnectionGhost } from './sameConnectionGhost';
import { adoptSocketToken } from './adoptSocketToken';
import { decideClassroomHost } from './classroomHostGate.js';
import { validatePayload, createGameSchema } from '../utils/socketValidation.js';
import { stopAllBots } from '../modules/botManager.js';
import { notifyRoomCreated } from '../modules/notificationService.js';

interface CreateGamePayload {
  gameCode: string;
  roomName?: string;
  language?: Language;
  hostUsername?: string;
  playerId?: string;
  avatar?: Avatar;
  authToken?: string;
  signedOut?: boolean;
  guestTokenHash?: string;
  guestSessionId?: string;
  isRanked?: boolean;
  isPrivate?: boolean;
  isClassroom?: boolean;
  isQuickPlay?: boolean;
  visibility?: RoomVisibility;
}

interface AuthConnection {
  socketId: string;
  gameCode: string;
  username: string;
  isHost: boolean;
}

// Guards against TOCTOU race in createGame: tracks game codes whose creation
// is in-flight (between gameExists check and createGame call across async yields).
const gamesBeingCreated = new Set<string>();

export function registerCreateGameHandler(io: Server, socket: Socket): void {
  // Handle game creation
  socket.on('createGame', async (data: CreateGamePayload) => {
    try {
      if (!checkRateLimit(socket.id)) {
        inc('rateLimited');
        socket.emit('rateLimited');
        return;
      }

      // Per-action rate limit for room creation
      const rl = await checkSocketRateLimit(socket.id, 'roomCreate');
      if (!rl.allowed) {
        logger.warn('RATE_LIMIT', 'Rate limited', { socketId: socket.id, action: 'roomCreate' });
        socket.emit('rate-limited', { action: 'roomCreate', retryAfterMs: rl.retryAfterMs });
        return;
      }

      const validation = validatePayload(createGameSchema, data);
      if (!validation.success) {
        logger.warn('SOCKET', `Create game validation failed: ${validation.error}`, { socketId: socket.id });
        emitError(socket, ErrorCodes.VALIDATION_INVALID_PAYLOAD, { message: `Invalid request: ${validation.error}` });
        return;
      }

      const { gameCode, roomName, language, hostUsername, playerId, avatar, authToken, signedOut, guestTokenHash, guestSessionId, isRanked, isPrivate: requestedPrivate, isQuickPlay, visibility: requestedVisibility } = validation.data as CreateGamePayload;

      await adoptSocketToken(socket, { authToken, signedOut });
      const authUserId = getAuthUserId(socket) ?? undefined;

      const blockMatch = await isBlocked({
        authUserId,
        guestSessionId,
        ip: getIpFromSocket(socket),
      });
      if (blockMatch) {
        logger.warn('SOCKET', `Blocked ${blockMatch.blockType} attempted to create ${gameCode}: ${blockMatch.reason ?? 'no reason noted'}`);
        emitError(socket, ErrorCodes.PLAYER_BLOCKED);
        return;
      }

      // Ranked rooms: never trust client isRanked alone. Require explicit
      // server opt-in + a short-lived match ticket stamped by matchmaking
      // (verified user id, room code, host role). Spoofed authUserId in the
      // createGame payload is ignored for this check.
      let rankedAllowedUserIds: string[] | undefined;
      if (isRanked) {
        if (!isRankedMatchmakingEnabled()) {
          logger.warn('SOCKET', `Rejected ranked room ${gameCode}: matchmaking disabled`);
          emitError(socket, ErrorCodes.AUTH_FORBIDDEN, {
            message: 'Ranked matchmaking is not enabled',
          });
          return;
        }
        const verifiedId = getAuthUserId(socket);
        const ticket = (socket.data as { rankedMatchTicket?: RankedMatchTicket | null })?.rankedMatchTicket;
        if (
          !verifiedId ||
          !isRankedMatchTicketValid(ticket, { roomId: gameCode, role: 'host', playerId: verifiedId })
        ) {
          logger.warn('SOCKET', `Rejected ranked room ${gameCode}: missing/invalid match ticket`);
          emitError(socket, ErrorCodes.AUTH_FORBIDDEN, {
            message: 'Ranked rooms require a valid matchmaking ticket',
          });
          return;
        }
        rankedAllowedUserIds = [ticket!.playerId, ticket!.opponentId];
        // Consume host ticket so it cannot mint a second ranked room.
        (socket.data as { rankedMatchTicket?: RankedMatchTicket | null }).rankedMatchTicket = null;
      }

      logger.info('SOCKET', `Create game request: ${gameCode} by ${hostUsername}${isRanked ? ' (RANKED)' : ''}`, {
        socketId: socket.id,
        hasAvatar: !!avatar,
        hasAuth: !!authUserId
      });

      const sanitizedPlayerId = playerId || undefined;

      if (gameExists(gameCode) || gamesBeingCreated.has(gameCode)) {
        if (tryReclaimClassroomHostSeat(io, socket, { gameCode, authUserId, hostUsername })) return;
        logger.info('SOCKET', `Game code already exists or in-flight: ${gameCode}`);
        emitError(socket, ErrorCodes.GAME_ALREADY_EXISTS);
        return;
      }

      // Lock the game code during async work to prevent TOCTOU races
      gamesBeingCreated.add(gameCode);
      try {

      const classroomGate = await decideClassroomHost(socket, gameCode, requestedPrivate === true);
      if (!classroomGate.allowed) {
        if (classroomGate.reason === 'ended') {
          logger.info('SOCKET', `Refused createGame on ended classroom code ${gameCode}`, { socketId: socket.id });
          emitError(socket, ErrorCodes.GAME_ENDED, { message: 'This game has ended. Start a new game for a fresh code.' });
          return;
        }
        logger.warn('SOCKET', `Refused createGame on classroom code ${gameCode}: socket is not the classroom teacher`, { socketId: socket.id });
        emitError(socket, ErrorCodes.AUTH_FORBIDDEN, { message: 'Only the teacher can open this classroom game' });
        return;
      }
      const { isClassroom, isPrivate } = classroomGate;
      // A guest has no friends list, so "friends" fails closed to link-only.
      const visibility: RoomVisibility = requestedVisibility === 'friends' && !getAuthUserId(socket) ? 'private' : requestedVisibility ?? 'public';
      const accountId = !isClassroom && inClassroomElsewhere(io, socket, authUserId, gameCode) ? undefined : authUserId;

      if (accountId) {
        await handleExistingAuthConnection(io, socket, accountId, gameCode,
          isClassroom ? { classroomId: classroomGate.classroomId, teacherId: classroomGate.teacherId } : undefined);
      }
      const roomLanguage = isClassroom ? (classroomGate.recordLanguage ?? await classroomRoomLanguage(gameCode, language)) : (language || 'en');

      // Re-check after async yield — another socket may have created it
      if (gameExists(gameCode)) {
        // Expected TOCTOU race; rejecting cleanly. Info-only.
        logger.info('SOCKET', `Game code created by another socket during async: ${gameCode}`);
        emitError(socket, ErrorCodes.GAME_ALREADY_EXISTS);
        return;
      }

      const game = createGame(gameCode, {
        hostSocketId: socket.id,
        hostUsername: hostUsername || 'Host',
        hostPlayerId: sanitizedPlayerId,
        roomName: roomName || gameCode,
        language: roomLanguage,
        isRanked: isRanked || false,
        rankedAllowedUserIds,
        isPrivate,
        isClassroom,
        isQuickPlay: isQuickPlay || false,
        visibility,
        allowLateJoin: isRanked ? false : true
      });

      const gameLang = roomLanguage;
      try {
        await ensureLanguageLoaded(gameLang);
        logger.debug('DICT', `Language ${gameLang} preloaded for game ${gameCode}`);
      } catch (error) {
        logger.error('DICT', `Failed to preload language ${gameLang} for game ${gameCode}: ${error}`);
      }

      const hostAuthUserId = (isClassroom ? authUserId : accountId) ?? null;
      const hostAvatar = { customAvatar: resolveAvatarConfig(avatar?.customAvatar, hostAuthUserId || hostUsername || 'Host') };
      logger.info('HOST_JOIN', `Adding host ${hostUsername || 'Host'} to game ${gameCode} with authUserId=${hostAuthUserId || 'NONE'}, guestHash=${guestTokenHash ? 'yes' : 'no'}`);
      addUserToGame(gameCode, hostUsername || 'Host', socket.id, {
        avatar: hostAvatar,
        isHost: true,
        playerId: sanitizedPlayerId,
        authUserId: hostAuthUserId,
        guestTokenHash: guestTokenHash || null,
        guestSessionId: guestSessionId || null
      });

      joinRoom(socket, getGameRoom(gameCode));
      leaveRoom(socket, LOBBY_ROOM); // Stop receiving lobby broadcasts while in-game

      socket.emit('joined', {
        success: true,
        gameCode,
        isHost: true,
        username: hostUsername || 'Host',
        roomName: roomName || gameCode,
        language: roomLanguage,
        isPrivate,
        visibility,
        users: getGameUsers(gameCode)
      });

      logger.info('SOCKET', `Game ${gameCode} created successfully by ${hostUsername}`);

      ensureGame(gameCode);
      broadcastActiveRooms(io, getActiveRooms());

      broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
        users: getGameUsers(gameCode)
      });
      announceClassroomRoomOpened(io, gameCode, isClassroom ? classroomGate.classroomId : undefined); // students parked on "waiting for your teacher" walk in now

      try {
        await saveGameState(gameCode, game as unknown as Parameters<typeof saveGameState>[1]);
      } catch (err: unknown) {
        const error = err as Error;
        logger.error('REDIS', 'Failed to save game state', error);
        safeEmit(socket, 'warning', {
          type: 'persistence',
          message: 'Game state could not be saved.'
        });
      }

      notifyRoomCreated({
        gameCode,
        roomName: roomName || gameCode,
        language: roomLanguage,
        hostUsername: hostUsername || 'Host',
        isAuthenticated: !!authUserId,
        isRanked: isRanked || false
      }).catch((err: Error) => {
        logger.error('SOCKET', `Failed to notify room created for ${gameCode}: ${err.message}`);
      });

      } finally {
        gamesBeingCreated.delete(gameCode);
      }
    } catch (error: unknown) {
      gamesBeingCreated.delete((data as CreateGamePayload)?.gameCode);
      const err = error as Error;
      logger.error('SOCKET', `Unhandled error in createGame handler: ${err.message}`, {
        stack: err.stack,
        socketId: socket.id,
        gameCode: (data as CreateGamePayload)?.gameCode
      });
      emitError(socket, ErrorCodes.INTERNAL_ERROR, { message: 'Failed to create game. Please try again.' });
    }
  });
}

/**
 * Handle existing authenticated connection when creating a game
 */
export async function handleExistingAuthConnection(
  io: Server,
  socket: Socket,
  authUserId: string,
  gameCode: string,
  nextClassroom?: { classroomId?: string; teacherId?: string }
): Promise<void> {
  const existingConnection: AuthConnection | null = getAuthUserConnection(authUserId);
  if (!existingConnection) return;

  const isSameSocket = existingConnection.socketId === socket.id;

  if (!isSameSocket) {
    const oldSocket = getSocketById(io, existingConnection.socketId);
    if (oldSocket && oldSocket.connected && !parkSameConnectionGhost(oldSocket, socket)) {
      safeEmit(oldSocket, 'sessionMigrated', {
        message: 'Your session was moved to another tab'
      });
      disconnectSocket(oldSocket, true);
    }
  }

  if (existingConnection.isHost) {
    const oldGame = getGame(existingConnection.gameCode);
    if (oldGame) {
      if (oldGame.reconnectionTimeout) {
        clearTimeout(oldGame.reconnectionTimeout);
        oldGame.reconnectionTimeout = null;
      }
      // Same class, new game: the students follow the teacher (classroomGameMove.ts).
      const classMoved = !!nextClassroom && await announceClassroomMove(io, {
        fromCode: existingConnection.gameCode,
        toCode: gameCode,
        toClassroomId: nextClassroom.classroomId,
        teacherId: nextClassroom.teacherId,
        students: Math.max(0, getGameUsers(existingConnection.gameCode).filter((u) => !u.isHost).length),
        exceptSocketIds: [socket.id, existingConnection.socketId],
      });
      if (!classMoved) {
        broadcastToRoom(io, getGameRoom(existingConnection.gameCode), 'hostLeftRoomClosing', {
          message: 'Host started a new game. Room is closing.',
          i18nKey: 'multiplayerFlow.hostLeftReason.hostSwitchedRoom',
          i18nParams: { host: existingConnection.username },
          reason: 'host_switched_room'
        });
      }
      clearGameTimer(existingConnection.gameCode);
      deleteGame(existingConnection.gameCode);
      broadcastActiveRooms(io, getActiveRooms());
    }
  } else {
    removeUserFromGame(existingConnection.gameCode, existingConnection.username);

    if (isRoomEmpty(existingConnection.gameCode) && !someoneMayReturn(getGame(existingConnection.gameCode), existingConnection.username)) {
      logger.info('SOCKET', `Old room ${existingConnection.gameCode} is empty after player switch - closing immediately`);
      clearGameTimer(existingConnection.gameCode);
      stopAllBots(existingConnection.gameCode);
      deleteGame(existingConnection.gameCode);
      broadcastActiveRooms(io, getActiveRooms());
    } else {
      const oldGame = getGame(existingConnection.gameCode);
      if (oldGame) {
        broadcastToRoom(io, getGameRoom(existingConnection.gameCode), 'updateUsers', {
          users: getGameUsers(existingConnection.gameCode)
        });
      }
    }
  }

  if (isSameSocket) {
    leaveRoom(socket, getGameRoom(existingConnection.gameCode));
  }
}
