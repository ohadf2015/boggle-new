/**
 * After-round handlers: reset, ready for next game, and results requests.
 */

import type { Server, Socket } from 'socket.io';
import {
  getGameBySocketId,
  getGame,
  resetGameForNewRound,
  getGameUsers,
  getUsernameBySocketId,
  markPlayerReadyForNextGame,
} from '../modules/gameStateManager.js';
import { broadcastToRoom, getGameRoom } from '../utils/socketHelpers.js';
import { emitError, ErrorCodes } from '../utils/errorHandler.js';
import { clearAutoStartState } from '../modules/lobbyAutoStart.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import gameStartCoordinator from '../utils/gameStartCoordinator.js';
import { clearGameTimer, hasGameTimer } from '../utils/timerManager.js';
import logger from '../utils/logger.js';
import { endGame } from './shared.js';
import { resendFinishedResults } from './finishedResultsResend';
import { handleQuizRequestResults } from './vocabQuizHandler.js';
import { stopAllBots } from '../modules/botManager.js';

interface ResetGameCallback {
  (result: { success: boolean; error?: string; gameState?: string }): void;
}

export function registerResetHandlers(io: Server, socket: Socket): void {
  // Handle reset game
  socket.on('resetGame', (data: unknown, callback?: ResetGameCallback) => {
    try {
      if (!checkRateLimit(socket.id)) {
        socket.emit('rateLimited');
        if (typeof callback === 'function') callback({ success: false, error: 'Rate limited' });
        return;
      }

      // Only use server-side socket mapping — never trust client-supplied gameCode
      const gameCode = getGameBySocketId(socket.id);
      if (!gameCode) {
        emitError(socket, ErrorCodes.PLAYER_NOT_IN_GAME);
        if (typeof callback === 'function') callback({ success: false, error: 'Not in game' });
        return;
      }

      const game = getGame(gameCode);
      if (!game) {
        emitError(socket, ErrorCodes.GAME_NOT_FOUND);
        if (typeof callback === 'function') callback({ success: false, error: 'Game not found' });
        return;
      }

      // Verify host identity: primary check via hostSocketId; secondary check via auth ID
      // for the legitimate case where a host reconnected and hostSocketId was restored but
      // the in-memory pointer hasn't been updated yet.
      const isHostBySocketId = game.hostSocketId === socket.id;
      const verifiedUserId = socket.data?.verifiedUserId as string | undefined;
      const hostUser = Object.values(game.users).find((u) => u.isHost);
      const isHostByAuthId =
        !!verifiedUserId &&
        !!hostUser?.authUserId &&
        hostUser.authUserId === verifiedUserId;
      if (!isHostBySocketId && !isHostByAuthId) {
        emitError(socket, ErrorCodes.PLAYER_NOT_HOST, { message: 'Only host can reset the game' });
        if (typeof callback === 'function') callback({ success: false, error: 'Only host can reset' });
        return;
      }

      const stateBeforeReset = game.gameState;
      clearGameTimer(gameCode);
      gameStartCoordinator.cleanupSequence(gameCode);
      clearAutoStartState(gameCode);
      stopAllBots(gameCode);

      const resetSuccess = resetGameForNewRound(gameCode, { abortLiveRound: true });
      const gameAfterReset = getGame(gameCode);
      const stateAfterReset = gameAfterReset?.gameState;

      logger.info('SOCKET', `Game ${gameCode} reset: ${stateBeforeReset} -> ${stateAfterReset} (success: ${resetSuccess})`);

      if (!resetSuccess) {
        logger.error('SOCKET', `Failed to reset game ${gameCode} from state ${stateBeforeReset}`);
        if (typeof callback === 'function') callback({ success: false, error: 'Reset failed' });
        return;
      }

      broadcastToRoom(io, getGameRoom(gameCode), 'resetGame', {
        users: getGameUsers(gameCode),
        gameSessionId: gameAfterReset?.gameSessionId
      });

      if (typeof callback === 'function') {
        callback({ success: true, gameState: stateAfterReset });
      }
    } catch (err) {
      logger.error('SOCKET', `resetGame error: ${(err as Error).message}`);
      if (typeof callback === 'function') callback({ success: false, error: 'Reset failed unexpectedly' });
    }
  });

  // Handle player confirming ready for next game
  socket.on('confirmReadyForNextGame', () => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);

    if (!gameCode || !username) return;

    const game = getGame(gameCode);
    if (!game || game.gameState !== 'finished') return;

    const result = markPlayerReadyForNextGame(gameCode, username);
    if (!result) return;

    logger.info('SOCKET', `Player ${username} confirmed ready for next game in ${gameCode} (${result.readyCount}/${result.totalPlayers})`);

    broadcastToRoom(io, getGameRoom(gameCode), 'playersReadyUpdate', {
      readyCount: result.readyCount,
      totalPlayers: result.totalPlayers,
      readyUsernames: result.readyUsernames
    });

    // Auto-advance: when ALL non-host players are ready, notify the host
    if (result.readyCount >= result.totalPlayers && result.totalPlayers > 0) {
      logger.info('SOCKET', `All non-host players ready in ${gameCode} — notifying host to auto-advance`);
      broadcastToRoom(io, getGameRoom(gameCode), 'allPlayersReady', {
        readyCount: result.readyCount,
        totalPlayers: result.totalPlayers,
      });
    }
  });

  // Handle client requesting results after reconnection
  // If the client missed 'validatedScores'/'validationComplete' due to a brief disconnect,
  // this lets them retrieve the cached payload.
  socket.on('requestResults', () => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) return;

    const game = getGame(gameCode);
    if (!game) return;

    if (game.gameState === 'finished') {
      resendFinishedResults(socket, gameCode, game);
      return;
    }

    // The client only asks for results once it believes the game ended (its
    // 15s "waiting for results" watchdog fired). If the game is still
    // in-progress but its server clock has genuinely run out, the end-trigger
    // was lost (dropped in-memory timer / transition race). Force-finalize so
    // the player isn't stuck on an empty "Calculating results" screen forever.
    // Only 'in-progress' games are eligible: a 'waiting' (between-rounds lobby)
    // game keeps a stale gameStartedAt from the prior round and must never be
    // force-ended by a reconnecting client. Clock-expiry guard prevents ending
    // a genuinely live game early.
    if (game.gameState !== 'in-progress') return;
    const durationSec = game.gameDuration || game.timerSeconds || 180;
    const startedAt = game.gameStartedAt;
    const clockExpired = !!startedAt && Date.now() - startedAt >= durationSec * 1000;
    // A Redis-rehydrated game can lose gameStartedAt (persisted as `?? ''`,
    // restored as `undefined`). With a falsy startedAt the clock-expiry check
    // above can never recover it — yet if the game ALSO has no in-memory timer
    // the round is genuinely orphaned (nothing will ever end it). The client
    // only asks after its 15s end-watchdog fired, so force-finalize rather than
    // leave it stuck on "Calculating results" forever. Requiring !hasGameTimer
    // ensures a live game (timer ticking, merely missing a stamp) is never
    // ended early.
    const orphanedNoTimer = !startedAt && !hasGameTimer(gameCode);
    if (clockExpired || orphanedNoTimer) {
      // A live vocab quiz room looks orphaned to every check above and is not:
      // the quiz owns its own clock, so it sets no start stamp and no board
      // timer. Ending it here runs the board's end path, which persists
      // board-shaped results and takes the once-per-game classroom
      // persistence key — that is how game GHYRVS lost a full round of
      // student answers on 2026-09-05. The quiz answers for itself.
      if (handleQuizRequestResults(io, socket, gameCode)) return;
      logger.info('SOCKET', `requestResults on ${clockExpired ? 'overdue' : 'orphaned (no start stamp + no timer)'} in-progress game ${gameCode} — forcing endGame`);
      endGame(io, gameCode);
    }
  });
}
