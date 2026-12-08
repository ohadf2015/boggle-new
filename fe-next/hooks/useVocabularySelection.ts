'use client';

import { useState, useEffect, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { checkWordIntegration, type WordIntegrationResult } from './useWordIntegration';
import type { Language } from '@/shared/types';
import logger from '@/utils/logger';

/**
 * Options for the vocabulary selection hook
 */
interface UseVocabularySelectionOptions {
  /** Socket.IO client instance */
  socket: Socket | null;
  /** Game code for the multiplayer session */
  gameCode: string;
  /** Language of the game words */
  language: Language;
  /** Whether current user is the host */
  isHost: boolean;
  /** Current game state (only allow selection when 'finished') */
  gameState: string;
}

/**
 * Selected word with integration status
 */
export interface SelectedWord extends WordIntegrationResult {
  // Inherits: word, canIntegrate, reason
}

/**
 * Hook for vocabulary word selection in multiplayer games
 *
 * Enables hosts to select words after a game ends.
 * Uses Socket.IO for real-time synchronization and checkWordIntegration to
 * determine if words can be embedded in future grids.
 *
 * @param options - Configuration options
 * @returns Selection state and actions
 *
 * @example
 * ```tsx
 * const { selectedWords, toggleWord, canSelect } = useVocabularySelection({
 *   socket,
 *   gameCode: 'ABCD',
 *   language: 'en',
 *   isHost: true,
 *   gameState: 'finished'
 * });
 * ```
 */
export function useVocabularySelection(options: UseVocabularySelectionOptions) {
  const { socket } = options;
  const [selectedWords, setSelectedWords] = useState<SelectedWord[]>([]);

  // Calculate if selection is allowed
  const canSelect = options.isHost && options.gameState === 'finished';

  // Listen for selection updates from server
  useEffect(() => {
    if (!socket) return;

    const handleUpdate = (data: { selectedWords: string[] }) => {
      logger.debug('[useVocabularySelection] Selection updated:', data);

      // Enrich with canIntegrate status
      const enriched = data.selectedWords.map(word => {
        const integration = checkWordIntegration(word, options.language);
        return integration;
      });

      setSelectedWords(enriched);
    };

    socket.on('vocabularySelectionUpdated', handleUpdate);

    return () => {
      socket.off('vocabularySelectionUpdated', handleUpdate);
    };
  }, [socket, options.language]);

  /**
   * Toggle word selection (add/remove from lesson)
   *
   * @param word - Word to toggle
   */
  const toggleWord = useCallback((word: string) => {
    if (!socket || !canSelect) {
      logger.warn('[useVocabularySelection] Cannot select word:', { canSelect, hasSocket: !!socket });
      return;
    }

    const isSelected = selectedWords.some(w => w.word === word);

    logger.debug('[useVocabularySelection] Toggling word:', { word, isSelected });

    socket.emit('selectVocabularyWord', {
      word,
      include: !isSelected,
    });
  }, [socket, canSelect, selectedWords]);

  return {
    /** Currently selected words with integration status */
    selectedWords,
    /** Toggle word selection (add/remove) */
    toggleWord,
    /** Whether selection is allowed (host in finished state) */
    canSelect,
  };
}
