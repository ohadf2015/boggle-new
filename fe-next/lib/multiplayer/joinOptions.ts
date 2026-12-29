import type { RoomVisibility } from '@/shared/types/game';

/** What a join or create carries besides the room and the name. */
export interface JoinOptions {
  isPrivate?: boolean;
  isClassroom?: boolean;
  quickPlay?: boolean;
  autoRetry?: boolean;
  isRanked?: boolean;
  visibility?: RoomVisibility;
  /** The player tapped join, as opposed to an invite link that joins on open. */
  tapped?: boolean;
}
