/**
 * Lobby handlers: ready state, auto-start cancel, guest rename and results reveal.
 */

import type { Server, Socket } from 'socket.io';
import {
  getGameBySocketId,
  getUsernameBySocketId,
  getGame,
  markPlayerReadyForNextGame,
  unmarkPlayerReady,
  getPlayersReadyCount,
  updateUsernameMapping,
  getGameUsers,
} from '../modules/gameStateManager.js';
import { broadcastToRoom, getGameRoom } from '../utils/socketHelpers.js';
import { shouldTriggerAutoStart, cancelAutoStartCountdown } from '../modules/lobbyAutoStart.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import logger from '../utils/logger.js';
import { checkGuestRename, renamePlayerInGame } from '../modules/playerRename.js';

export function registerLobbyHandlers(io: Server, socket: Socket): void {
  // Handle player toggling lobby ready state
  socket.on('lobbyReady', (data: { ready: boolean }) => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);

    if (!gameCode || !username) return;

    const game = getGame(gameCode);
    if (!game || game.gameState !== 'waiting') return;

    if (data?.ready) {
      markPlayerReadyForNextGame(gameCode, username);
    } else {
      unmarkPlayerReady(gameCode, username);
    }

    const result = getPlayersReadyCount(gameCode);
    if (result) {
      broadcastToRoom(io, getGameRoom(gameCode), 'playersReadyUpdate', {
        readyCount: result.readyCount,
        totalPlayers: result.totalPlayers,
        readyUsernames: result.readyUsernames,
      });

      // Everyone (non-host humans) is ready in the *waiting* lobby: nudge the
      // host so it knows it can start. The game does NOT auto-start — the host
      // stays in explicit control via the "Start Battle" button (product
      // decision: removed the server-owned auto-start countdown).
      if (data?.ready && shouldTriggerAutoStart(result.readyCount, result.totalPlayers)) {
        broadcastToRoom(io, getGameRoom(gameCode), 'allPlayersReady', {
          readyCount: result.readyCount,
          totalPlayers: result.totalPlayers,
        });
      } else if (!data?.ready) {
        cancelAutoStartCountdown(gameCode, () =>
          broadcastToRoom(io, getGameRoom(gameCode), 'lobbyAutoStartCancelled', {})
        );
      }
    }
  });

  // Host cancelled the auto-start countdown (wants to keep waiting / tweak settings).
  socket.on('lobbyAutoStartCancel', () => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) return;
    const game = getGame(gameCode);
    // Only the host may cancel the lobby auto-start.
    if (!game || game.hostSocketId !== socket.id) return;
    cancelAutoStartCountdown(gameCode, () =>
      broadcastToRoom(io, getGameRoom(gameCode), 'lobbyAutoStartCancelled', {})
    );
  });

  // Handle guest name update in lobby
  socket.on('updateGuestName', (data: { newName: string }) => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);

    if (!gameCode || !username || !data?.newName) return;

    const game = getGame(gameCode);
    if (!game || game.gameState !== 'waiting') return;

    const check = checkGuestRename(game, username, data.newName);
    if (!check) return;
    if ('refusal' in check) {
      socket.emit('error', check.refusal);
      return;
    }
    const trimmedName = check.name;

    if (trimmedName !== username) {
      // Re-key every username-keyed structure (users record, host identity,
      // ready state, lobby chat, …) atomically — hosts included. Pre-fix this
      // path rejected hosts (`user.isHost` guard) and migrated only a couple of
      // maps, so a host's rename never broadcast and only applied on the next
      // reconnect ("name not changed on the spot, takes multiple tries").
      renamePlayerInGame(game, username, trimmedName);
      updateUsernameMapping(gameCode, username, trimmedName, socket.id);
    }

    socket.emit('guestNameUpdated', { oldName: username, newName: trimmedName });

    broadcastToRoom(io, getGameRoom(gameCode), 'playerListUpdate', {
      users: getGameUsers(gameCode),
    });
    // The ready list goes by name, so a ready player who renames must be listed under the new one.
    const ready = getPlayersReadyCount(gameCode);
    if (ready) broadcastToRoom(io, getGameRoom(gameCode), 'playersReadyUpdate', ready);

    logger.info('SOCKET', `Guest ${username} changed name to ${trimmedName} in ${gameCode}`);
  });

  // Relay resultsRevealed from TV host to all players in room
  socket.on('resultsRevealed', () => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) return;

    const game = getGame(gameCode);
    if (!game) return;

    // Only the host (TV) can trigger reveal
    if (game.hostSocketId !== socket.id) return;

    broadcastToRoom(io, getGameRoom(gameCode), 'resultsRevealed', {});
    logger.info('SOCKET', `TV host revealed results in ${gameCode}`);
  });

  // Handle request to get current ready count
  socket.on('getPlayersReadyCount', () => {
    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) return;

    const result = getPlayersReadyCount(gameCode);
    if (result) {
      socket.emit('playersReadyUpdate', {
        readyCount: result.readyCount,
        totalPlayers: result.totalPlayers,
        readyUsernames: result.readyUsernames
      });
    }
  });
}
