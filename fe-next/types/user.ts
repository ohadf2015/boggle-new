/**
 * User and Authentication Type Definitions
 */

import type { LeaderboardEntry } from '../shared/types/game';

export interface Session {
  gameCode: string;
  username: string;
  isHost: boolean;
  roomName?: string;
  hostUsername?: string; // Host's player name (only for hosts)
  language: string;
  timestamp: number;
}

// Re-export LeaderboardEntry from shared types for consistency
export type { LeaderboardEntry };
