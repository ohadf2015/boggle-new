import { practiceSeatJoinFlag } from '@/utils/practiceSeatStorage';
import { classroomHostJoinFlag } from '@/lib/education/classroomLivePath';
import { getStoredCustomAvatar } from '@/utils/profileStorage';
import { getRejoinIntent } from '@/utils/socketRejoin';

/**
 * The `join` payload that puts a seated player back in their room — used by
 * BOTH doors back in: a socket re-connect (useMultiplayerSocket onConnect) and
 * a page reload (useReloadRejoin). One payload shape through both (pitfall
 * class 3); a missing authToken used to lose the authenticated mapping.
 *
 * `null` = not seated (never joined, or LEFT: `clearSessionPreservingUsername`
 * keeps only the name) — so a reload after leaving stays on the entry, which
 * is the 2026-05-04 exit-trap guard.
 */
export interface RejoinSessionLike {
  gameCode?: string;
  username?: string;
}

export interface RejoinPayload {
  gameCode: string;
  username: string;
  authToken?: string;
  avatar?: unknown;
  guestTokenHash?: string;
  guestSessionId?: string;
  practiceSeat?: true;
  hostSeat?: true;
}

export function buildRejoinPayload(session: RejoinSessionLike | null | undefined, authToken: unknown): RejoinPayload | null {
  if (!session?.gameCode || !session.username) return null;
  const payload: RejoinPayload = { gameCode: session.gameCode, username: session.username };
  if (typeof authToken === 'string' && authToken) payload.authToken = authToken;

  // After the reconnect grace the seat is gone and this payload creates a new one: it must look like the old one.
  const intent = getRejoinIntent();
  const joined = intent?.gameCode === session.gameCode ? intent : null;
  const deviceAvatar = payload.authToken ? null : getStoredCustomAvatar();
  const avatar = deviceAvatar ? { customAvatar: deviceAvatar } : joined?.avatar;
  if (avatar) payload.avatar = avatar;
  if (joined?.guestTokenHash) payload.guestTokenHash = joined.guestTokenHash;
  if (joined?.guestSessionId) payload.guestSessionId = joined.guestSessionId;
  return { ...payload, ...practiceSeatJoinFlag(), ...classroomHostJoinFlag() };
}
