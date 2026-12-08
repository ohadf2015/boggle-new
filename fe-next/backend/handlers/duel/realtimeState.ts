import type { DuelComboState } from '@/backend/modules/duelCombo';

export interface RealtimeGameState {
  challengerId: string;
  opponentId: string;
  lessonId: string;
  boardState: string[][];
  language: string;
  timeLimit: number;
  startTime: string;
  challengerWords: string[];
  opponentWords: string[];
  challengerScore: number;
  opponentScore: number;
  /**
   * Per-player combo chains. Lazily created so duels started before this
   * shipped (and the existing handler tests) keep working without them.
   */
  challengerCombo?: DuelComboState;
  opponentCombo?: DuelComboState;
  /** Set to true when completion is in progress — blocks new word submissions */
  completing?: boolean;
}

/**
 * In-memory map of active real-time duels
 * Exported for testing access
 */
export const realtimeGames = new Map<string, RealtimeGameState>();
