type RosterEntry =
  | string
  | { username: string; isHost?: boolean; isBot?: boolean; isPractice?: boolean; disconnected?: boolean; playerId?: string | null; socketId?: string | null };

/** Real students in the room, by stable id: the teacher, bots and the teacher's practice seat do not count. */
export function countClassStudents(players: ReadonlyArray<RosterEntry> | undefined): number {
  const ids = new Set<string>();
  for (const p of players ?? []) {
    if (typeof p === 'string') ids.add(`name:${p}`);
    else if (!p.isHost && !p.isBot && !p.isPractice) ids.add(p.playerId ?? p.socketId ?? `name:${p.username}`);
  }
  return ids.size;
}

/**
 * An empty classroom lobby used to leave with no confirm. That is the end
 * teachers tap before anyone has sat down, so it always asks.
 */
export function classroomLobbyExitSkipsConfirm(_args: {
  classroom: boolean;
  rosterKnown: boolean;
  players: ReadonlyArray<RosterEntry> | undefined;
}): boolean {
  return false;
}

/** The share-code confirm: the roster has arrived and no student is seated. */
export function emptyLobbyEndConfirm(args: {
  classroom: boolean;
  rosterKnown: boolean;
  players: ReadonlyArray<RosterEntry> | undefined;
}): boolean {
  return args.classroom && args.rosterKnown && countClassStudents(args.players) === 0;
}

export type ClassroomExitPhase = 'lobby' | 'round' | 'game';

/** Mid-round, a teacher pressing exit means "stop the round"; only the lobby and results ask about closing the room. */
export function classroomExitPhase(args: { inLobby: boolean; roundRunning: boolean }): ClassroomExitPhase {
  if (args.inLobby) return 'lobby';
  return args.roundRunning ? 'round' : 'game';
}

/** The server's rule on an arcade host leaving (hostManager.getNextEligibleHost): a connected person takes the seat, else the room closes. Tournament and ranked rooms always close. */
export function hostSeatHandsOver({ players, username, closesWithHost }: {
  players: ReadonlyArray<RosterEntry> | undefined;
  username: string;
  closesWithHost: boolean;
}): boolean {
  if (closesWithHost) return false;
  return (players ?? []).some((p) => (typeof p === 'string' ? p !== username : p.username !== username && !p.isHost && !p.isBot && !p.disconnected));
}
