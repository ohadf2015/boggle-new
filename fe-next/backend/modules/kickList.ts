import type { GameState } from './gameState/types.js';
import { lockSeatsOf } from './classroomLobbyLock.js';

interface KickIdentity {
  username: string;
  authUserId?: string | null;
  guestTokenHash?: string | null;
}

const seatKeys = (who: KickIdentity) => lockSeatsOf([{ authUserId: who.authUserId }, { guestTokenHash: who.guestTokenHash }]);

/** The account and guest seat sit in the same persisted set as the name; older rooms hold names only. */
export function rememberKick(game: GameState, who: KickIdentity): void {
  game.kickedPlayers ??= new Set<string>();
  game.kickedPlayers.add(who.username);
  // A class keeps the name only: a teacher removes a wrong name so the student can join again.
  if (!game.isClassroom) for (const key of seatKeys(who)) game.kickedPlayers.add(key);
}

export function isKicked(game: GameState, who: KickIdentity): boolean {
  const kicked = game.kickedPlayers;
  return !!kicked && [who.username, ...seatKeys(who)].some((key) => kicked.has(key));
}
