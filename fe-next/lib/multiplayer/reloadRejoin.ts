import { practiceSeatJoinFlag } from '@/utils/practiceSeatStorage';
import { classroomHostJoinFlag } from '@/lib/education/classroomLivePath';
import { getGuestSessionId, hasGuestSession, hashToken } from '@/utils/guestManager';
import { getSeatKey } from '@/utils/seatKey';
import { getSeatToken } from '@/utils/socketRejoin';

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
  guestTokenHash?: string;
  seatKey?: string;
  guestSessionId?: string;
  practiceSeat?: true;
  hostSeat?: true;
}

export async function buildRejoinPayload(session: RejoinSessionLike | null | undefined, authToken: unknown): Promise<RejoinPayload | null> {
  if (!session?.gameCode || !session.username) return null;
  const payload: RejoinPayload = { gameCode: session.gameCode, username: session.username };
  if (typeof authToken === 'string' && authToken) payload.authToken = authToken;

  const seatKey = getSeatKey(session.gameCode);
  if (seatKey) payload.seatKey = seatKey;
  // A seat from before seats had keys goes back for the token hash it was taken with.
  const deviceId = payload.authToken || !hasGuestSession() ? null : getGuestSessionId();
  const guestTokenHash = getSeatToken(session.gameCode) ?? (deviceId ? await hashToken(deviceId) : null);
  if (guestTokenHash) payload.guestTokenHash = guestTokenHash;
  // The block list knows a guest by this id.
  if (deviceId) payload.guestSessionId = deviceId;
  return { ...payload, ...practiceSeatJoinFlag(), ...classroomHostJoinFlag() };
}
