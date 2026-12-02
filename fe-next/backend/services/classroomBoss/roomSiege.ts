/** Word Siege room state: one pure siege beside the game object. Reached only through roomBoss's hooks. */
import type { Server } from 'socket.io';
import type { GameState } from '../../modules/gameState/types.js';
import { broadcastToRoom, volatileBroadcastToRoom, getGameRoom } from '../../utils/socketHelpers.js';
import { CLASSROOM_SIEGE_EVENTS } from '@/shared/types/classroomSiege';
import { createSiege, endSiege, setAim, shiftSiege, shoot, tick, toView, type SiegeState, type SiegeView } from '@/shared/siege/engine';

interface RoomSiege {
  state: SiegeState;
  armedAt: number;
  clockStarted: boolean;
  pausedAt: number | null;
  sessionId: unknown;
}

const SIEGES = new WeakMap<GameState, RoomSiege>();

export function sendSiege(io: Server, gameCode: string, view: SiegeView | null, volatile = false): void {
  (volatile ? volatileBroadcastToRoom : broadcastToRoom)(io, getGameRoom(gameCode), CLASSROOM_SIEGE_EVENTS.state, view);
}

export function clearSiege(game: GameState): void {
  SIEGES.delete(game);
}

export function armSiege(io: Server, gameCode: string, game: GameState, input: { students: number; roundSeconds: number; now: number }): void {
  const round = game.modeHistory?.length ?? 1;
  const state = createSiege({ seed: `${gameCode}:${round}`, ...input });
  SIEGES.set(game, { state, armedAt: input.now, clockStarted: false, pausedAt: null, sessionId: game.gameSessionId });
  sendSiege(io, gameCode, toView(state, input.now));
}

export function siegeOf(game: GameState): RoomSiege | undefined {
  return SIEGES.get(game);
}

export function startSiegeClock(game: GameState, now: number): void {
  const s = SIEGES.get(game);
  if (!s || s.clockStarted) return;
  s.state = shiftSiege(s.state, now - s.armedAt);
  s.clockStarted = true;
}

export function pauseSiege(game: GameState, now: number): void {
  const s = SIEGES.get(game);
  if (s && s.pausedAt === null) s.pausedAt = now;
}

export function resumeSiege(game: GameState, now: number): void {
  const s = SIEGES.get(game);
  if (!s || s.pausedAt === null) return;
  s.state = shiftSiege(s.state, now - s.pausedAt);
  s.pausedAt = null;
}

const running = (game: GameState): RoomSiege | null => {
  const s = SIEGES.get(game);
  return s && s.clockStarted && s.pausedAt === null ? s : null;
};

/** Once a second; re-sending the whole view also catches up reconnecting phones. Returns true on a fresh win. */
export function tickSiege(io: Server, gameCode: string, game: GameState, now: number): void {
  const s = running(game);
  if (!s) return;
  s.state = tick(s.state, now);
  sendSiege(io, gameCode, toView(s.state, now), s.state.status === 'fighting');
}

/** Returns true when this shot cleared the last wave. */
export function shootSiege(io: Server, gameCode: string, game: GameState, input: { username: string; word: string; fromLesson?: boolean; now: number }): boolean {
  const s = SIEGES.get(game);
  if (!s) return false;
  const r = shoot(s.state, input);
  if (!r.shot) return false;
  s.state = r.state;
  sendSiege(io, gameCode, toView(r.state, input.now));
  return r.state.status === 'won';
}

export function aimSiege(io: Server, gameCode: string, game: GameState, username: string, lane: number): void {
  const s = SIEGES.get(game);
  if (!s) return;
  const next = setAim(s.state, username, lane);
  if (next === s.state) return;
  s.state = next;
  sendSiege(io, gameCode, toView(next), true);
}

/** Round over: returns whether the castle survived, or null when there was no siege. */
export function finishSiege(io: Server, gameCode: string, game: GameState): boolean | null {
  const s = SIEGES.get(game);
  if (!s) return null;
  s.state = endSiege(s.state);
  sendSiege(io, gameCode, toView(s.state));
  return s.state.status !== 'overrun';
}
