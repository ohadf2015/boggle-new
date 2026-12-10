/**
 * In-round socket handlers: board words, start/countdown acks, end and Blast dead ends.
 */

import type { Server, Socket } from 'socket.io';
import type { Language } from '@/shared/types';
import { getGameBySocketId, getUsernameBySocketId, getGame } from '../modules/gameStateManager.js';
import { emitError, ErrorCodes } from '../utils/errorHandler.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import gameStartCoordinator from '../utils/gameStartCoordinator.js';
import { getRandomLongWordsWithTheme } from '../dictionary.js';
import logger from '../utils/logger.js';
import { startGameTimer, endGame } from './shared.js';
import { validatePayload, getWordsForBoardSchema } from '../utils/socketValidation.js';
import { isInProgress } from '../utils/gameStateMachine.js';
import { registerStartGameHandler } from './gameStartHandler.js';
import { refreshBlastBoardOnDeadEnd } from '../modules/blastBoardRegen.js';

interface StartGameAckPayload {
  messageId: string;
}

interface CountdownCompletePayload {
  messageId: string;
}

interface GetWordsForBoardPayload {
  language: Language;
  boardSize?: { rows: number; cols: number };
}

export function registerRoundHandlers(io: Server, socket: Socket): void {
  // Handle request for words to embed in board
  socket.on('getWordsForBoard', (data: GetWordsForBoardPayload) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    const validation = validatePayload(getWordsForBoardSchema, data);
    if (!validation.success) {
      logger.warn('SOCKET', `getWordsForBoard validation failed: ${validation.error}`, { data });
      emitError(socket, ErrorCodes.VALIDATION_INVALID_PAYLOAD, { message: `Invalid request: ${validation.error}` });
      return;
    }

    const { language, boardSize } = validation.data as GetWordsForBoardPayload;
    const rows = boardSize?.rows || 5;
    const cols = boardSize?.cols || 5;
    const totalCells = rows * cols;
    const wordCount = Math.min(35, Math.max(5, Math.floor(totalCells / 3)));
    const maxWordLen = Math.min(12, Math.max(rows, cols));
    const result = getRandomLongWordsWithTheme(language || 'en', wordCount, 3, maxWordLen);
    socket.emit('wordsForBoard', {
      words: result.words,
      theme: result.theme
    });
  });

  // Register startGame handler from extracted module
  registerStartGameHandler(io, socket);

  // Handle start game acknowledgment — confirms delivery only.
  // Timer start is now gated on `countdownComplete` (post-animation),
  // not on ack (post-receipt), so the round timer doesn't tick down
  // while players are still watching the 3-2-1-GO countdown.
  socket.on('startGameAck', (data: StartGameAckPayload) => {
    const { messageId } = data;
    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);

    if (!gameCode || !username) return;

    gameStartCoordinator.recordAcknowledgment(gameCode, username, messageId);
  });

  // Handle countdown completion — fires after client's pre-game animation
  // finishes. When all expected players report, start the authoritative timer.
  socket.on('countdownComplete', (data: CountdownCompletePayload) => {
    const { messageId } = data;
    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);

    if (!gameCode || !username) return;

    const result = gameStartCoordinator.recordCountdownComplete(gameCode, username, messageId);

    if (result.valid && result.allReady) {
      const game = getGame(gameCode);
      startGameTimer(io, gameCode, game?.gameDuration || game?.timerSeconds || 180);
    }
  });

  // Handle end game
  socket.on('endGame', () => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) {
      emitError(socket, ErrorCodes.PLAYER_NOT_IN_GAME);
      return;
    }

    const game = getGame(gameCode);
    if (!game) {
      emitError(socket, ErrorCodes.GAME_NOT_FOUND);
      return;
    }

    if (game.hostSocketId !== socket.id) {
      emitError(socket, ErrorCodes.PLAYER_NOT_HOST);
      return;
    }

    endGame(io, gameCode);
  });

  // Blast dead-end: this player's board has no word left. Boards are per player,
  // so only a solo room ends early; otherwise the reporter gets a fresh board.
  socket.on('blastDeadEnd', (payload?: unknown) => {
    const shuffle = typeof payload === 'object' && payload !== null && (payload as { shuffle?: unknown }).shuffle === true;
    if (!checkRateLimit(socket.id)) { socket.emit('rateLimited'); return; }
    const gameCode = getGameBySocketId(socket.id);
    if (!gameCode) return;
    const game = getGame(gameCode);
    if (!game || game.gameMode !== 'blast' || !isInProgress(game.gameState)) return;
    const username = getUsernameBySocketId(socket.id);
    if (!username) return;
    if (refreshBlastBoardOnDeadEnd({ io, gameCode, game, username, socket, now: Date.now(), shuffle }) === 'solo') endGame(io, gameCode);
  });
}
