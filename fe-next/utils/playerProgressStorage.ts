/**
 * Player Progress Storage
 * Tracks training game progress to enable progressive mode discovery
 */

import { getJsonFromLocalStorage, saveJsonToLocalStorage } from './storageHelpers';

const STORAGE_KEY = 'lexiclash_player_progress';

export interface PlayerProgress {
  trainingGamesPlayed: number;
  hasSeenModePrompt: boolean;
  promptDismissedAt: string | null;
  firstGameAt: string | null;
}

const DEFAULT_PROGRESS: PlayerProgress = {
  trainingGamesPlayed: 0,
  hasSeenModePrompt: false,
  promptDismissedAt: null,
  firstGameAt: null,
};

/**
 * Get current player progress from localStorage
 */
export const getPlayerProgress = (): PlayerProgress => {
  const stored = getJsonFromLocalStorage<Partial<PlayerProgress>>(STORAGE_KEY, {});
  return { ...DEFAULT_PROGRESS, ...stored };
};

/**
 * Save player progress to localStorage
 */
const savePlayerProgress = (progress: PlayerProgress): void => {
  saveJsonToLocalStorage(STORAGE_KEY, progress);
};

/**
 * Increment training games counter
 * Call this when a single player / practice game ends
 */
export const incrementTrainingGames = (): void => {
  const progress = getPlayerProgress();

  progress.trainingGamesPlayed += 1;

  if (!progress.firstGameAt) {
    progress.firstGameAt = new Date().toISOString();
  }

  savePlayerProgress(progress);
};
