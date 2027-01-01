import type { GameState } from './gameState/types.js';
import { lockSeatsOf } from './classroomLobbyLock.js';

interface SeatIdentity {
  authUserId?: string | null;
  guestTokenHash?: string | null;
  seatKeyHash?: string | null;
}

interface KickIdentity extends SeatIdentity {
  username: string;
}

const seatKeys = (who: SeatIdentity) => lockSeatsOf([{ authUserId: who.authUserId }, { guestTokenHash: who.guestTokenHash }, { seatKeyHash: who.seatKeyHash }]);

/** The account and guest seat sit in the same persisted set as the name; older rooms hold names only. */
export function rememberKick(game: GameState, who: KickIdentity): void {
  game.kickedPlayers ??= new Set<string>();
  game.kickedPlayers.add(who.username);
  // A class keeps the name only: a teacher removes a wrong name so the student can join again.
  if (game.isClassroom) return;
  // One person can sit twice in a room: a key another seat still holds is not this seat's alone.
  const held = new Set(Object.entries(game.users).filter(([name]) => name !== who.username).flatMap(([, user]) => seatKeys(user)));
  for (const key of seatKeys(who)) if (!held.has(key)) game.kickedPlayers.add(key);
}

export function isKicked(game: GameState, who: KickIdentity): boolean {
  const kicked = game.kickedPlayers;
  return !!kicked && [who.username, ...seatKeys(who)].some((key) => kicked.has(key));
}
