/**
 * Hybrid Validation - Cost-Efficient AI Usage
 * Determines when to use AI validation vs community votes
 */

import logger from '../utils/logger';
import { gameCleanupEmitter } from '../events/gameCleanup';

export interface SelfHealingConfig {
  WORDS_PER_PLAYER: number;
  THRESHOLD_PROXIMITY: number;
  MIN_VOTES_FOR_REVIEW: number;
  AI_DISAGREEMENT_THRESHOLD: number;
  MAX_AI_VALIDATIONS_PER_GAME: number;
  MIN_WORD_LENGTH_FOR_AI: number;
  SKIP_AI_IF_COMMUNITY_NEGATIVE: boolean;
}

export const SELF_HEALING_CONFIG: SelfHealingConfig = {
  WORDS_PER_PLAYER: 3,
  THRESHOLD_PROXIMITY: 3,
  MIN_VOTES_FOR_REVIEW: 4,
  AI_DISAGREEMENT_THRESHOLD: 5,
  MAX_AI_VALIDATIONS_PER_GAME: 5,
  MIN_WORD_LENGTH_FOR_AI: 3,
  SKIP_AI_IF_COMMUNITY_NEGATIVE: true
};

// Track AI validation usage per game
const gameAIValidationCount = new Map<string, number>();


/**
 * Reset AI validation count for a game (call at game start)
 */
export function resetGameAIValidationCount(gameCode: string): void {
  gameAIValidationCount.set(gameCode, 0);
  logger.debug('CommunityWords', `Reset AI validation count for game ${gameCode}`);
}

/**
 * Clean up game tracking data when game ends
 */
export function cleanupGameTracking(gameCode: string): void {
  gameAIValidationCount.delete(gameCode);
}

// cleanupGameTracking existed but was called from nowhere, so gameAIValidationCount
// retained one entry per game forever. deleteGame emits gameEnd on every deletion
// path, so subscribing here releases it regardless of how the game ended.
gameCleanupEmitter.onGameEnd(({ gameCode }) => {
  cleanupGameTracking(gameCode);
});
