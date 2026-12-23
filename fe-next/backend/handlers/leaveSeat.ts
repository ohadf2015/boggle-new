import type { Server } from 'socket.io';
import type { GameState } from '../modules/gameState/types.js';
import {
  deleteGame,
  removeUserFromGame,
  getGameUsers,
  getActiveRooms,
  isRoomEmpty,
  getPublicSpectators,
  getNextEligibleHost,
  transferHost,
} from '../modules/gameStateManager.js';
import { broadcastToRoom, broadcastActiveRooms, getGameRoom } from '../utils/socketHelpers.js';
import timerManager, { clearGameTimer } from '../utils/timerManager.js';
import { cleanupGameBots } from '../modules/botManager.js';
import gameStartCoordinator from '../utils/gameStartCoordinator.js';
import logger from '../utils/logger.js';
import { isInProgress } from '../utils/gameStateMachine.js';
import { removeMidRoundLeaver } from './midRoundLeave.js';
import { someoneMayReturn } from './droppedSeats.js';
import { sessionEndedNotice } from './classroomSessionEndedNotice';
import { broadcastClassroomRoster } from './classroomRosterBroadcast.js';

/** Give up a seat for good, by Exit or by going to another room: the host role passes on, or the room closes. */
export function leaveSeat(io: Server, gameCode: string, game: GameState, username: string, socketId: string, leaveSocketRoom: () => void): void {
  // Check if leaving user is the host
  const isLeavingUserHost = game.hostUsername === username;

  // Explicit `leaveRoom` (the user pressed Exit) — always fully remove,
  // regardless of game state. Distinct from a transport disconnect, which
  // hits `connectionHandler` and marks the user as `disconnected: true`
  // pending a reconnect grace window. If we kept the in-progress slot open
  // here, the user would silently auto-resume on next visit — surprising.
  if (isInProgress(game.gameState) || game.gameState === 'finished') {
    removeMidRoundLeaver(io, gameCode, game, socketId, username);

    logger.info('SOCKET', `${username} left room ${gameCode} (in-progress — fully removed on explicit exit)`);

    broadcastToRoom(io, getGameRoom(gameCode), 'playerLeft', {
      username,
      message: `${username} left the room`
    });

    broadcastToRoom(io, getGameRoom(gameCode), 'spectatorList', {
      spectators: getPublicSpectators(gameCode)
    });
  } else {
    // Game not started yet - fully remove user
    // Audit MED #6 (2026-05-10): also clear any stale reconnect timers from
    // a prior network flap, mirroring the in-progress branch above. Without
    // this, a player who flapped + then explicitly leaves leaves a phantom
    // timer in the manager that never fires (game already cleaned up) but
    // wastes a slot in the timer map.
    timerManager.clearTimer(`reconnect:${gameCode}:${username}`);
    if (isLeavingUserHost) {
      timerManager.clearTimer(`hostReconnect:${gameCode}`);
    }
    removeUserFromGame(gameCode, username);
    logger.info('SOCKET', `${username} left room ${gameCode} (waiting state - fully removed)`);
  }

  leaveSocketRoom();

  // Check if room is now empty and close it immediately
  if (isRoomEmpty(gameCode) && !someoneMayReturn(game, username)) {
    logger.info('SOCKET', `Room ${gameCode} is empty after ${username} left - closing immediately`);
    clearGameTimer(gameCode);
    cleanupGameBots(gameCode);
    gameStartCoordinator.cleanupSequence(gameCode);
    deleteGame(gameCode);
    broadcastActiveRooms(io, getActiveRooms());
    return;
  }

  // Handle host transfer if the leaving user was the host
  if (isLeavingUserHost) {
    // Same rule as a host disconnect: a classroom, ranked or tournament seat is never handed to another player.
    const skipTransfer = game.isClassroom || game.isRanked || !!game.tournamentId;
    // With everyone else away, one of them gets the role; expireHost moves it on if somebody else is back first.
    const nextHost = skipTransfer ? null : getNextEligibleHost(gameCode, username)
      ?? Object.keys(game.users).find((name) => !game.users[name].isBot);
    if (nextHost) {
      timerManager.clearTimer(`reconnect:${gameCode}:${nextHost}`);
      const transferResult = transferHost(gameCode, nextHost, true);
      if (transferResult.success) {
        logger.info('SOCKET', `Host transferred in game ${gameCode}: ${username} -> ${nextHost} (explicit leave)`);

        // Notify all players about the host transfer
        broadcastToRoom(io, getGameRoom(gameCode), 'hostTransferred', {
          previousHost: username,
          newHost: nextHost,
          message: `${username} left. ${nextHost} is now the host.`,
          i18nKey: 'multiplayerFlow.hostTransferredAnnouncement',
          i18nParams: { previousHost: username, newHost: nextHost }
        });
      }
    } else {
      // No eligible host found - close the room
      logger.info('SOCKET', `No eligible host found for game ${gameCode} after host ${username} left - closing room`);
      clearGameTimer(gameCode);
      cleanupGameBots(gameCode);
      gameStartCoordinator.cleanupSequence(gameCode);

      broadcastToRoom(io, getGameRoom(gameCode), 'hostLeftRoomClosing', game.isClassroom ? sessionEndedNotice() : {
        message: 'Host left and no other players available. Room is closing.',
        i18nKey: 'multiplayerFlow.hostLeftReason.explicitNoSuccessor',
        i18nParams: { host: username },
        reason: 'explicit_no_successor'
      });

      deleteGame(gameCode);
      broadcastActiveRooms(io, getActiveRooms());
      return;
    }
  }

  broadcastToRoom(io, getGameRoom(gameCode), 'updateUsers', {
    users: getGameUsers(gameCode)
  });
  if (game.isClassroom) broadcastClassroomRoster(io, gameCode);
  broadcastActiveRooms(io, getActiveRooms());
}
