/** A student picks which Word Siege lane their words defend. */
import { z } from 'zod';
import type { Server, Socket } from 'socket.io';
import { getGame, getGameBySocketId, getUsernameBySocketId } from '../modules/gameStateManager.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import { aimSiege } from '../services/classroomBoss/roomSiege.js';
import { CLASSROOM_SIEGE_EVENTS } from '@/shared/types/classroomSiege';
import { SIEGE_LANES } from '@/shared/siege/engine';

const aimSchema = z.object({ lane: z.number().int().min(0).max(SIEGE_LANES - 1) });

export function registerClassroomSiegeHandlers(io: Server, socket: Socket): void {
  socket.on(CLASSROOM_SIEGE_EVENTS.aim, (data: unknown) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }
    const payload = aimSchema.safeParse(data);
    if (!payload.success) return;
    // The room and name come from the socket, never from the payload.
    const gameCode = getGameBySocketId(socket.id);
    const username = getUsernameBySocketId(socket.id);
    const game = gameCode ? getGame(gameCode) : null;
    if (!gameCode || !username || !game) return;
    aimSiege(io, gameCode, game, username, payload.data.lane);
  });
}
