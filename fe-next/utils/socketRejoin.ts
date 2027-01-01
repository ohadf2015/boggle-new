/**
 * Rejoin-intent carrier.
 *
 * Problem it solves: on a server restart (version upgrade/deploy) the backend
 * rehydrates game state from Redis but CANNOT rehydrate the in-memory
 * socket→game / socket→username maps — socket ids are ephemeral, so a
 * reconnecting client arrives with a fresh id the server has never seen. Its
 * recovery handlers (`requestResults`, `requestGameState`) are gated on
 * `getGameBySocketId(socket.id)` and silently no-op, so the player is stuck:
 * any action is rejected with "You are not in a game" and the results page is
 * blank.
 *
 * Fix: when a player joins a multiplayer game we remember the exact `join`
 * payload here. On every RECONNECT, SocketContext re-emits `join` with it,
 * driving the server's existing (idempotent, validated) reconnection path that
 * rebuilds the socket mapping and restores in-progress board OR finished
 * results. The intent is cleared the moment the player legitimately leaves
 * (see `clearSession` in `utils/session.ts`), so a stale descriptor can never
 * pull a player back into a game they exited.
 *
 * Kept deliberately separate from `socket.auth` (which already carries the auth
 * token, see useMultiplayerSocket) and from React state — it must outlive the
 * socket instance AND any single component, but reset on a full page reload
 * (where the normal join flow runs again anyway).
 */

import { getSeatKey } from '@/utils/seatKey';
import { getJsonFromStorage, removeFromStorage, saveJsonToStorage } from '@/utils/storageHelpers';

export interface RejoinIntent {
  gameCode: string;
  username: string;
  authUserId?: string | null;
  guestTokenHash?: string | null;
  guestSessionId?: string | null;
  avatar?: unknown;
  /** Teacher practice seat (see utils/practiceSeatStorage). */
  practiceSeat?: true;
  /** Classroom host board (see lib/education/classroomLivePath). */
  hostSeat?: true;
  /** They tapped join, so a reconnect is not asked for a tap again. */
  tapped?: true;
}

type RejoinJoin = RejoinIntent & { authToken?: string; seatKey?: string };

let currentIntent: RejoinIntent | null = null;

// Proves whose seat it is for a seat from before seats had keys (see utils/seatKey). Signing in clears the device's own guest id, so the room's token is kept here.
const SEAT_TOKEN_KEY = 'lexiclash_seat_token';

/** The guest token this device joined `gameCode` with; it outlives a page reload. */
export function getSeatToken(gameCode: string): string | null {
  const seat = getJsonFromStorage<{ gameCode?: string; hash?: string } | null>(SEAT_TOKEN_KEY, null);
  return seat?.gameCode === gameCode ? seat.hash ?? null : null;
}

/** Who the last handshake was opened as. Kept out of the intent, so the token cannot travel with it into a log or an error report. */
let handshake: { token: string; userId: string } | null = null;

export function setHandshake(next: { token: string; userId: string } | null): void {
  handshake = next;
}

/** Read at once, never awaited: a second `join` without a token would otherwise get there first. */
export const getHandshakeToken = (): string | undefined => handshake?.token;

/** Remember how to rejoin the game the player just joined. */
export function setRejoinIntent(intent: RejoinIntent): void {
  currentIntent = intent;
  if (intent.guestTokenHash) saveJsonToStorage(SEAT_TOKEN_KEY, { gameCode: intent.gameCode, hash: intent.guestTokenHash });
}

/** Forget the rejoin intent — the player has left this game. */
export function clearRejoinIntent(): void {
  currentIntent = null;
  removeFromStorage(SEAT_TOKEN_KEY);
}

/** The current rejoin intent, or null if the player is not in a game. */
export function getRejoinIntent(): RejoinIntent | null {
  return currentIntent;
}

/** Added only on the way out, so neither secret travels with the intent into a log or an error report. */
function withProof(intent: RejoinIntent, authToken: string | undefined): RejoinJoin {
  const seatKey = getSeatKey(intent.gameCode);
  return { ...intent, ...(authToken && { authToken }), ...(seatKey && { seatKey }) };
}

/**
 * Decide what (if anything) to re-emit as `join` when a socket fires `connect`.
 *
 * Only a RECONNECT triggers a rejoin: the very first connect is already handled
 * by the lobby's own join flow, so re-emitting there would be a redundant
 * double-join. With no intent the player isn't in a game, so nothing happens.
 */
export function planReconnectRejoin(opts: {
  isReconnect: boolean;
  intent: RejoinIntent | null;
}): RejoinJoin | null {
  if (!opts.isReconnect || !opts.intent) return null;
  return withProof(opts.intent, handshake?.token);
}

const NOT_SEATED_REJOIN_THROTTLE_MS = 5000;

/** The server lost this socket's seat without a disconnect (e.g. a recovery emit raced the rejoin): re-seat it. */
export function planNotSeatedRejoin(opts: {
  errorCode: unknown;
  intent: RejoinIntent | null;
  lastAttemptAt: number;
  now: number;
}): RejoinJoin | null {
  if (opts.errorCode !== 'PLAYER_NOT_IN_GAME' || !opts.intent) return null;
  if (opts.now - opts.lastAttemptAt < NOT_SEATED_REJOIN_THROTTLE_MS) return null;
  // The connection may be older than the seat, and then belong to someone else.
  const same = handshake && handshake.userId === opts.intent.authUserId;
  return withProof(opts.intent, same ? handshake!.token : undefined);
}
