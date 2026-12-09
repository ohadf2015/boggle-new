'use client';

import { useMemo } from 'react';
import { m } from 'framer-motion';
import { Check, AlertTriangle, BookOpen } from 'lucide-react';
import { Socket } from 'socket.io-client';
import { useVocabularySelection } from '@/hooks/useVocabularySelection';
import { cn } from '@/lib/utils';
import type { Language } from '@/shared/types';

/**
 * Word item from game results
 */
interface WordItem {
  word: string;
  score: number;
  foundBy?: string[];
}

/**
 * Props for HostWordSelector component
 */
interface HostWordSelectorProps {
  /** Socket.IO client instance */
  socket: Socket | null;
  /** Game code for the multiplayer session */
  gameCode: string;
  /** Language of the game words */
  language: Language;
  /** Whether current user is the host */
  isHost: boolean;
  /** Current game state */
  gameState: string;
  /** All words found during the game */
  allWords: WordItem[];
  /** Translation function */
  t: (key: string, params?: Record<string, string | number>) => string;
}

/**
 * Host Word Selector Component
 *
 * Allows multiplayer hosts (who are teachers) to select vocabulary words
 * after a game ends. Shows integration status (can embed in grids vs track only).
 *
 * Features:
 * - Visual distinction for selected words (neo-cyan border)
 * - Integration status icons (checkmark for dictionary, warning for community words)
 * - Neo-brutalist styling (shadow-hard, border-neo, dark theme)
 * - Mobile responsive grid layout
 *
 * @example
 * ```tsx
 * <HostWordSelector
 *   socket={socket}
 *   gameCode="ABCD"
 *   language="en"
 *   isHost={true}
 *   gameState="finished"
 *   allWords={[{word: "cat", score: 3}, {word: "dog", score: 3}]}
 *   t={t}
 * />
 * ```
 */
export function HostWordSelector({
  socket,
  gameCode,
  language,
  isHost,
  gameState,
  allWords,
  t,
}: HostWordSelectorProps) {
  const { selectedWords, toggleWord, canSelect } = useVocabularySelection({
    socket,
    gameCode,
    language,
    isHost,
    gameState,
  });

  // Sort words by score (highest first) - must be before early return
  const sortedWords = useMemo(() => {
    return [...allWords].sort((a, b) => b.score - a.score);
  }, [allWords]);

  // Only show if host and game is finished
  if (!canSelect) return null;

  return (
    <div className="bg-neo-navy/80 border-neo rounded-neo p-4 shadow-hard">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-neo-display text-lg text-neo-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-neo-cyan" />
          {t('teacher.wordSelector.title')}
        </h3>
      </div>

      {/* Words Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-64 overflow-y-auto">
        {sortedWords.map(({ word, score }) => {
          const isSelected = selectedWords.some((w) => w.word === word.toLowerCase());
          const integration = selectedWords.find((w) => w.word === word.toLowerCase());

          return (
            <m.button
              key={word}
              onClick={() => toggleWord(word)}
              whileTap={{ scale: 0.95 }}
              className={cn(
                'flex items-center justify-between p-2 rounded-neo border-2 transition-colors',
                isSelected
                  ? 'bg-neo-cyan/20 border-neo-cyan text-neo-white'
                  : 'bg-neo-navy/50 border-gray-600 text-gray-300 hover:border-gray-400'
              )}
            >
              <span className="font-neo-body text-sm uppercase">{word}</span>
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-400">{score}</span>
                {isSelected && integration && (
                  integration.canIntegrate ? (
                    <span title={t('teacher.lesson.canIntegrate')}>
                      <Check className="w-4 h-4 text-neo-lime" />
                    </span>
                  ) : (
                    <span title={t('teacher.lesson.cannotIntegrate')}>
                      <AlertTriangle className="w-4 h-4 text-neo-yellow" />
                    </span>
                  )
                )}
              </div>
            </m.button>
          );
        })}
      </div>
    </div>
  );
}
