/**
 * Single Player Game Hooks
 * Extracted hooks for better code organization and testability
 */

export { useBotSimulation } from './useBotSimulation';
export { useSpamDetection } from './useSpamDetection';
export { useWordSubmission } from './useWordSubmission';
export { useGridInit } from './useGridInit';
export { useSinglePlayerCore } from './useSinglePlayerCore';

// Re-export types
export type { UseSpamDetectionReturn } from './useSpamDetection';
