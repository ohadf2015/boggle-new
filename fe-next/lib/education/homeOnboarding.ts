export interface FirstRunFacts {
  classroomCount: number;
  /** Students across all classes: anyone joined means the code was shared, whatever the copy flag says. */
  studentCount: number;
  inviteCopied: boolean;
  /** A real 2+ player round completed (server-stamped). */
  liveStarted: boolean;
  /** Live games in the recent activity window: real play history proves the first round, whatever the flag says. */
  gamesPlayed: number;
}

/** A teacher's first run is over once a class exists, its code has been shared and a real round was played. */
export function isFirstRunComplete({ classroomCount, studentCount, inviteCopied, liveStarted, gamesPlayed }: FirstRunFacts): boolean {
  const codeShared = inviteCopied || studentCount > 0;
  const played = liveStarted || gamesPlayed > 0;
  return classroomCount > 0 && codeShared && played;
}
