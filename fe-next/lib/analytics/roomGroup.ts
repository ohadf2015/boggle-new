/** About four thousand groups for some hundreds of millions of codes, so a group never leads back to a room. */
const GROUPS = 4096;

/** Which players shared a room, for analytics that must not hold the room's code. */
export function roomGroup(gameCode: string | null | undefined): string | undefined {
  if (!gameCode) return undefined;
  let h = 0x811c9dc5;
  for (const ch of `roomgroup:${gameCode.toUpperCase()}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  h ^= h >>> 15;
  return ((h >>> 0) % GROUPS).toString(16).padStart(3, '0');
}

interface MpRound {
  gameSessionId?: number | string | null;
  gameCode?: string | null;
  round?: number | null;
}

/** One key per multiplayer round, the same from the host's screen and from the results screen. */
export function mpRoundKey({ gameSessionId, gameCode, round }: MpRound): string | undefined {
  if (gameSessionId) return `mp:${gameSessionId}`;
  const group = roomGroup(gameCode);
  return group ? `mp:${group}:${round ?? 0}` : undefined;
}
