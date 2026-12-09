/**
 * Debug and reconnect state handlers: answer a client that lost the game state.
 */

import type { Server, Socket } from 'socket.io';
import type { GameState } from '../modules/gameState/types.js';
import { getGameBySocketId, getGame, getUsernameBySocketId, getLeaderboard } from '../modules/gameStateManager.js';
import { safeEmit } from '../utils/socketHelpers.js';
import { quizShellStartFor } from '../services/vocabQuizShell.js';
import { emitError, ErrorCodes } from '../utils/errorHandler.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import gameStartCoordinator from '../utils/gameStartCoordinator.js';
import { hasGameTimer } from '../utils/timerManager.js';
import * as Sentry from '@sentry/nextjs';
import logger from '../utils/logger.js';
import { startGameTimer } from './shared.js';
import { resendFinishedResults } from './finishedResultsResend';
import { isInProgress } from '../utils/gameStateMachine.js';
import { isGameStarting, waitForGameStart } from './gameStartMutex.js';
import { buildRoundPayload } from '../modes/roundPayload.js';

export function registerStateRecoveryHandlers(io: Server, socket: Socket): void {
  // Debug: Get current game state (development only)
  socket.on('debugGameState', () => {
    if (process.env.NODE_ENV === 'production') return;
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    const game = gameCode ? getGame(gameCode) : null;
    const isHost = game?.hostSocketId === socket.id;
    const isDev = process.env.NODE_ENV === 'development';
    socket.emit('debugGameStateResponse', {
      gameCode,
      gameState: game?.gameState || 'NO_GAME',
      // Only expose hostSocketId to the host or in dev mode
      ...(isHost || isDev ? { hostSocketId: game?.hostSocketId } : {}),
      mySocketId: socket.id,
      playerCount: game ? Object.keys(game.users || {}).length : 0,
      timestamp: Date.now()
    });
    logger.debug('SOCKET', `Game state query for ${gameCode}: ${game?.gameState || 'NO_GAME'}`);
  });

  // Handle requestGameState - recovery for players who missed startGame
  //
  // Both opening guards used to `return` in silence. This is the RECOVERY door:
  // the only client that knocks on it is one that is already stuck, so "no
  // answer" is the one response it cannot act on — the watchdog re-fires, the
  // server says nothing again, and a student sits on a spinner for the rest of
  // the lesson (recurring pitfall class 4). Worse, the server's in-memory
  // socket→game map is wiped by a restart, so an unseated socket is the NORMAL
  // state after a deploy, not an exotic one — and only `join` rebuilds that map
  // (see `utils/socketRejoin.ts`).
  //
  // `resetGame` below answers these same two conditions with these same two
  // errors. Two routes through one pair of guards must not diverge (class 3),
  // so this one now says what the sibling says. Both codes are in
  // `EXPECTED_SOCKET_ERROR_CODES`, so surfacing them costs no Sentry noise, and
  // the rate limiter above already bounds a retrying watchdog.
  socket.on('requestGameState', () => {
    if (!checkRateLimit(socket.id)) return;
    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) {
      logger.info(
        'SOCKET',
        `requestGameState from socket ${socket.id}, which is not seated in any game — ` +
          `answering PLAYER_NOT_IN_GAME. The client must re-emit \`join\` to rebuild the mapping.`
      );
      emitError(socket, ErrorCodes.PLAYER_NOT_IN_GAME);
      return;
    }

    const game = getGame(gameCode);
    if (!game) {
      logger.warn(
        'SOCKET',
        `requestGameState from socket ${socket.id} mapped to game ${gameCode}, which no longer exists — ` +
          `answering GAME_NOT_FOUND`
      );
      emitError(socket, ErrorCodes.GAME_NOT_FOUND);
      return;
    }

    // Mid-start the board is not dealt yet: wait for the start (capped), then answer with what is there.
    if (isGameStarting(gameCode)) {
      void waitForGameStart(gameCode).then(() => answerGameState(gameCode, getGame(gameCode) ?? game));
      return;
    }
    answerGameState(gameCode, game);
  });

  function answerGameState(gameCode: string, game: GameState): void {
    if (isInProgress(game.gameState)) {
      logger.info('SOCKET', `Sending game state to player who requested it in game ${gameCode}`);
      // A running Vocab Quiz: same shell start as `join` (pitfall 3), and no board clock to "recover".
      const quizShell = quizShellStartFor(gameCode);

      // Orphan-timer recovery: state says in-progress but no setInterval is
      // registered. Caused by a crash/race between `transitionGameState('START')`
      // and `startGameTimer()`. Without this branch the client watchdog loops
      // forever — server re-emits startGame with the same stale remainingTime
      // and never restarts the clock. Defense-in-depth: idempotent, safe to
      // call when timer is already running (`startGameTimer` clears first).
      // A teacher-paused round has no interval BY DESIGN — never "recover" it.
      // During the 3-2-1 the start sequence owns the clock; starting it here steals seconds.
      const startSequence = gameStartCoordinator.getSequenceStats(gameCode);
      const countdownOwnsClock = !!startSequence && !startSequence.timerStarted;
      if (!hasGameTimer(gameCode) && !game.isPaused && !quizShell && !countdownOwnsClock) {
        const recoverySeconds = game.remainingTime ?? game.timerSeconds;
        if (recoverySeconds && recoverySeconds > 0) {
          logger.info('SOCKET', `Orphan timer recovery: restarting interval for ${gameCode} at ${recoverySeconds}s`);
          Sentry.addBreadcrumb({
            category: 'mp.timer',
            message: 'mp_server_timer_orphan_recovered',
            level: 'info',
            data: {
              gameCode,
              gameState: game.gameState,
              remainingTime: game.remainingTime,
              timerSeconds: game.timerSeconds,
              gameSessionId: game.gameSessionId,
            },
          });
          startGameTimer(io, gameCode, recoverySeconds);
        }
      }


      // Same builder as the start broadcast, the `join` reconnect and late join
      // (pitfall class 3): this door used to hand Blast players the TEMPLATE
      // board instead of their own evolved one, and no found words.
      safeEmit(socket, 'startGame', buildRoundPayload(gameCode, game, {
        kind: 'recovery',
        username: getUsernameBySocketId(socket.id) ?? null,
      }));

      // Restore the player's live score. The board/timer ride on `startGame`,
      // but the score lives ONLY in the client `leaderboard[]` (fed by
      // `updateLeaderboard`). Without this emit, a player who recovers via this
      // watchdog path — rather than the primary `join` reconnect, which already
      // re-sends the leaderboard — sees "0 PUNTOS" until their next word. Mirror
      // playerReconnectHandler so both reconnect paths restore score identically.
      safeEmit(socket, 'updateLeaderboard', { leaderboard: getLeaderboard(gameCode) });
    } else if (game.gameState === 'finished') {
      // Reconnecting to a finished game — resend the SAME payload `requestResults`
      // below and `playerReconnectHandler` resend. See `finishedResultsResend`
      // for what a thinner one costs the client.
      resendFinishedResults(socket, gameCode, game);
    }
  }
}
