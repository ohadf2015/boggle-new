/**
 * Game Lifecycle Handler
 * Handles game lifecycle events: create, end, reset, ready state
 */

import type { Server, Socket } from 'socket.io';
import { registerCreateGameHandler, handleExistingAuthConnection } from './gameCreateHandler';
import { registerRoundHandlers } from './gameRoundHandlers';
import { registerStateRecoveryHandlers } from './gameStateRecoveryHandlers';
import { registerResetHandlers } from './gameResetHandlers';
import { registerLobbyHandlers } from './gameLobbyHandlers';

/**
 * Register game lifecycle socket event handlers
 */
function registerGameLifecycleHandlers(io: Server, socket: Socket): void {
  registerCreateGameHandler(io, socket);
  registerRoundHandlers(io, socket);
  registerStateRecoveryHandlers(io, socket);
  registerResetHandlers(io, socket);
  registerLobbyHandlers(io, socket);
}

/**
 * Initialize player data structures for a new game
 */
// Re-export from playerDataInit (extracted to break circular dep with gameStartHandler)
export { initializePlayerData, ensurePlayerState } from './playerDataInit.js';

export {
  registerGameLifecycleHandlers,
  handleExistingAuthConnection,
};
