/**
 * WordCraft Multiplayer Handler
 * Wires Socket.IO events to WordCraft match manager.
 * Server-authoritative: all moves validated server-side.
 */

import type { Server, Socket } from 'socket.io';
import { z } from 'zod';
import logger from '../utils/logger.js';
import { checkRateLimit, getIpFromSocket } from '../utils/rateLimiter.js';
import { validatePayload } from '../utils/socketValidation.js';
import { broadcastToRoom } from '../utils/socketHelpers.js';
import {
  initializeWordCraftMatch,
  startWordCraftClock,
  getMatchState,
  submitWordCraftMove,
  submitWordCraftPass,
  endWordCraftMatch,
  getRemainingTurnTime,
} from '../modules/wordcraftManager.js';
import { isValidWordLoaded } from '../dictionary.js';
import { createWordCraftBoard, createWordCraftBag } from '@/shared/utils/wordcraftBag.js';
import type {
  WordCraftPlacement,
  WordCraftGameState,
  WordCraftStatePayload,
  WordCraftTurn,
} from '@/shared/types/wordcraft';

// The id is the `?mp=` value of an invite link, not a room code.
const joinRoomSchema = z.object({
  roomId: z.string().min(1).max(64),
  username: z.string().transform((name) => Array.from(name).slice(0, 40).join('')),
});

/** Its own channel: a 1v1 match is not a game room and must not hear one. */
const wordcraftRoom = (roomId: string) => `wordcraft:${roomId}`;

/** How long a started match waits for somebody to come back once both players are gone. */
export const ABANDONED_MATCH_MS = 5 * 60_000;
/** Matches held at once. At the cap the longest-abandoned one makes way. */
export const MAX_MATCHES = 2000;
/** Abandoned matches one account, and one address (a school shares one), may keep waiting. */
export const MAX_ABANDONED_PER_ACCOUNT = 5;
export const MAX_ABANDONED_PER_ADDRESS = 40;

// Payload schemas
const submitMoveSchema = z.object({
  placements: z.array(
    z.object({
      tileId: z.string(),
      pos: z.object({ row: z.number(), col: z.number() }),
      letter: z.string(),
    })
  ),
  rack: z.array(z.object({ id: z.string(), letter: z.string() })),
});

const submitPassSchema = z.object({});

type SubmitMovePayload = z.infer<typeof submitMoveSchema>;

// Map roomId → { player1SocketId, player2SocketId, started }
// Usernames are recorded alongside the sockets so a player who drops and comes
// back is put in the SAME seat. Without that, if both players vanished the first
// to rejoin would take seat 1 — and seat 1's rack is a different player's tiles.
interface RoomSeats {
  player1SocketId?: string;
  player2SocketId?: string;
  player1Username?: string;
  player2Username?: string;
  started: boolean;
  cleanup?: NodeJS.Timeout;
  /** Who left last, while `cleanup` runs. */
  leftBy?: Leaver;
}
interface Leaver { account?: string; address: string }
const roomSeats = new Map<string, RoomSeats>();

export const wordcraftRoomCount = (): number => roomSeats.size;

function dropRoom(roomId: string): void {
  clearTimeout(roomSeats.get(roomId)?.cleanup);
  roomSeats.delete(roomId);
  endWordCraftMatch(roomId);
}

/** False when the server already holds as many matches as it will and every one is being played. */
function hasSpaceForRoom(): boolean {
  if (roomSeats.size < MAX_MATCHES) return true;
  for (const [roomId, seats] of roomSeats) {
    if (seats.cleanup) {
      dropRoom(roomId);
      return true;
    }
  }
  return false;
}

function trimAbandoned(mine: (by: Leaver) => boolean, limit: number): void {
  const held = [...roomSeats].filter(([, seats]) => seats.cleanup && seats.leftBy && mine(seats.leftBy));
  for (const [roomId] of held.slice(0, Math.max(0, held.length - limit))) dropRoom(roomId);
}

/** `leftBy` is given for a lost connection, which may come back; leaving on purpose does not wait. */
function releaseSeat(roomId: string, socketId: string, leftBy?: Leaver): void {
  const seats = roomSeats.get(roomId);
  if (!seats) return;
  if (seats.player1SocketId === socketId) seats.player1SocketId = undefined;
  if (seats.player2SocketId === socketId) seats.player2SocketId = undefined;
  if (seats.player1SocketId || seats.player2SocketId) return;

  // Nobody has played yet, or the game is over: there is no board to come back to.
  if (!leftBy || !seats.started || getMatchState(roomId)?.gameStatus === 'finished') {
    dropRoom(roomId);
    return;
  }
  clearTimeout(seats.cleanup);
  seats.cleanup = setTimeout(() => dropRoom(roomId), ABANDONED_MATCH_MS);
  seats.cleanup.unref?.();
  seats.leftBy = leftBy;
  // Back to the end, so the map lists abandoned matches longest-waiting first.
  roomSeats.delete(roomId);
  roomSeats.set(roomId, seats);
  if (leftBy.account) trimAbandoned((by) => by.account === leftBy.account, MAX_ABANDONED_PER_ACCOUNT);
  trimAbandoned((by) => by.address === leftBy.address, MAX_ABANDONED_PER_ADDRESS);
}

/**
 * Build the payload for ONE viewer: their own tiles, the opponent as a count.
 * Every wordcraftState emit goes through here, so a rack cannot leak to the
 * wrong socket and the client needs no seat branching to find its own tiles.
 */
function stateFor(seat: WordCraftTurn, state: WordCraftGameState, roomId: string): WordCraftStatePayload {
  const you = seat === 'player1' ? state.player1 : state.player2;
  const them = seat === 'player1' ? state.player2 : state.player1;
  return {
    board: state.board,
    you: { seat, username: you.username, score: you.score, rack: you.rack },
    opponent: { username: them.username, score: them.score, rackCount: them.rack.length },
    turn: state.turn,
    isYourTurn: state.turn === seat,
    gameStatus: state.gameStatus,
    winner: state.winner,
    remainingTime: getRemainingTurnTime(roomId),
  };
}

/**
 * Emit fresh game state to both players with their private racks.
 * Called after a move/pass to sync the board, scores, and refilled racks.
 */
function broadcastPrivateWordCraftState(io: Server, roomId: string): void {
  const state = getMatchState(roomId);
  const seats = roomSeats.get(roomId);
  if (!state || !seats) return;

  for (const seat of ['player1', 'player2'] as WordCraftTurn[]) {
    const socketId = seat === 'player1' ? seats.player1SocketId : seats.player2SocketId;
    if (!socketId) continue;
    io.sockets.sockets.get(socketId)?.emit('wordcraftState', stateFor(seat, state, roomId));
  }
}

export function registerWordCraftHandlers(io: Server, socket: Socket): void {
  const socketId = socket.id;
  let currentRoomId: string | null = null;
  let currentPlayer: 'player1' | 'player2' | null = null;

  // Track socket's room and assign seats
  socket.on('joinWordCraftRoom', (data: unknown) => {
    if (!checkRateLimit(socketId)) {
      socket.emit('wordcraftError', { error: 'RATE_LIMITED' });
      return;
    }

    const validation = validatePayload(joinRoomSchema, data);
    if (!validation.success) {
      socket.emit('wordcraftError', { error: 'INVALID_PAYLOAD', message: validation.error });
      return;
    }

    const { roomId, username } = validation.data as { roomId: string; username: string };

    if (currentRoomId === roomId && currentPlayer) {
      const current = getMatchState(roomId);
      if (current) {
        socket.emit('wordcraftState', stateFor(currentPlayer, current, roomId));
        return;
      }
    }
    if (currentRoomId) {
      socket.leave(wordcraftRoom(currentRoomId));
      releaseSeat(currentRoomId, socketId);
      currentRoomId = null;
      currentPlayer = null;
    }

    // Assign seat (player1 or player2) based on who joined first
    let seats = roomSeats.get(roomId);
    if (!seats) {
      if (!hasSpaceForRoom()) {
        logger.warn('WORDCRAFT', `Refused a new match: ${roomSeats.size} already open`);
        socket.emit('wordcraftError', { error: 'MATCH_CREATION_FAILED' });
        return;
      }
      seats = { started: false };
      roomSeats.set(roomId, seats);
    }

    // A returning player reclaims their own seat before any free seat is handed
    // out, so a reconnect can never drop someone into the opponent's rack.
    const reclaim: 'player1' | 'player2' | null =
      !seats.player1SocketId && seats.player1Username === username
        ? 'player1'
        : !seats.player2SocketId && seats.player2Username === username
          ? 'player2'
          : null;

    if (reclaim === 'player1' || (!reclaim && !seats.player1SocketId)) {
      seats.player1SocketId = socketId;
      seats.player1Username = username;
      currentPlayer = 'player1';
      logger.info(
        'WORDCRAFT',
        `Socket ${socketId} ${reclaim ? 'reclaimed' : 'assigned'} player1 in room ${roomId}`,
      );
    } else if (reclaim === 'player2' || !seats.player2SocketId) {
      seats.player2SocketId = socketId;
      seats.player2Username = username;
      currentPlayer = 'player2';
      logger.info(
        'WORDCRAFT',
        `Socket ${socketId} ${reclaim ? 'reclaimed' : 'assigned'} player2 in room ${roomId}`,
      );
    } else {
      socket.emit('wordcraftError', { error: 'ROOM_FULL' });
      return;
    }
    currentRoomId = roomId;
    clearTimeout(seats.cleanup);
    seats.cleanup = undefined;
    socket.join(wordcraftRoom(roomId));

    // Create match if it doesn't exist (first player joins)
    let state = getMatchState(roomId);
    if (!state) {
      try {
        const player1Username = currentPlayer === 'player1' ? username : 'Player 1';
        const player2Username = currentPlayer === 'player2' ? username : 'Player 2';

        // Create real 13x13 board and properly distributed tile bag
        const board = createWordCraftBoard(13);
        const bag = createWordCraftBag(Date.now());

        state = initializeWordCraftMatch({
          roomId,
          player1Username,
          player2Username,
          board,
          bag,
          turnDeadlineMs: 60000,
        });
        logger.info('WORDCRAFT', `Created new match in room ${roomId}`);
      } catch (err) {
        logger.error('WORDCRAFT', `Failed to create match: ${err}`);
        releaseSeat(roomId, socketId);
        currentRoomId = null;
        currentPlayer = null;
        socket.emit('wordcraftError', { error: 'MATCH_CREATION_FAILED' });
        return;
      }
    }

    // Both seats filled → now the turn clock may run. Before this point the
    // first player is alone and must not be able to forfeit on time.
    if (state && seats.player1SocketId && seats.player2SocketId && !seats.started) {
      seats.started = true;
      startWordCraftClock(roomId);
      logger.info('WORDCRAFT', `Both seats filled in room ${roomId} — turn clock started`);
    }

    // Send current state to the joining player
    // Only send your own rack for security (opponent can't see your tiles)
    if (state) {
      socket.emit('wordcraftState', stateFor(currentPlayer, state, roomId));
    }
  });

  // Submit a move (place tiles)
  socket.on('submitWordCraftMove', async (rawData: unknown) => {
    if (!currentRoomId || !currentPlayer || !checkRateLimit(socketId)) {
      socket.emit('wordcraftError', { error: 'RATE_LIMITED' });
      return;
    }

    const validation = validatePayload(submitMoveSchema, rawData);
    if (!validation.success) {
      socket.emit('wordcraftError', { error: 'INVALID_PAYLOAD', message: validation.error });
      return;
    }

    const { placements, rack } = validation.data as SubmitMovePayload;

    try {
      // ponytail: 1v1 racks are English-only (createWordCraftBag); pass the room language once it has one.
      const wordValidator = (word: string) => isValidWordLoaded(word.toLowerCase(), 'en');

      const result = await submitWordCraftMove(
        currentRoomId,
        currentPlayer,
        placements,
        rack,
        wordValidator
      );

      if (result.valid) {
        const state = getMatchState(currentRoomId);
        if (state) {
          // Broadcast move acceptance to room
          broadcastToRoom(io, wordcraftRoom(currentRoomId), 'wordcraftMoveAccepted', {
            placements,
            score: result.score,
            scoredWords: result.scoredWords,
            newTurn: state.turn,
            remainingTime: getRemainingTurnTime(currentRoomId),
          });
          // Emit fresh state to both players with their private racks and opponent counts
          broadcastPrivateWordCraftState(io, currentRoomId);
        }
      } else {
        socket.emit('wordcraftError', { error: result.error });
      }
    } catch (err) {
      logger.error('WORDCRAFT', `Move validation error: ${err}`);
      socket.emit('wordcraftError', { error: 'MOVE_VALIDATION_ERROR' });
    }
  });

  // Submit a pass
  socket.on('submitWordCraftPass', (rawData: unknown) => {
    if (!currentRoomId || !currentPlayer || !checkRateLimit(socketId)) {
      socket.emit('wordcraftError', { error: 'RATE_LIMITED' });
      return;
    }

    const validation = validatePayload(submitPassSchema, rawData);
    if (!validation.success) {
      socket.emit('wordcraftError', { error: 'INVALID_PAYLOAD' });
      return;
    }

    try {
      const result = submitWordCraftPass(currentRoomId, currentPlayer);

      if (result.valid) {
        const state = getMatchState(currentRoomId);
        if (state) {
          broadcastToRoom(io, wordcraftRoom(currentRoomId), 'wordcraftPassAccepted', {
            newTurn: state.turn,
            consecutivePasses: state.consecutivePasses,
            gameStatus: state.gameStatus,
            remainingTime: getRemainingTurnTime(currentRoomId),
          });
          // Emit fresh state to both players with their private racks
          broadcastPrivateWordCraftState(io, currentRoomId);
        }
      } else {
        socket.emit('wordcraftError', { error: result.error });
      }
    } catch (err) {
      logger.error('WORDCRAFT', `Pass error: ${err}`);
      socket.emit('wordcraftError', { error: 'PASS_ERROR' });
    }
  });

  socket.on('disconnect', () => {
    if (!currentRoomId) return;

    // Release the seat, keep a started match for a while: a player who refreshed
    // must land back on the same board.
    releaseSeat(currentRoomId, socketId, {
      account: socket.data?.verifiedUserId as string | undefined,
      address: getIpFromSocket(socket),
    });
    logger.info('WORDCRAFT', `Socket ${socketId} left room ${currentRoomId} — seat released`);
  });
}
