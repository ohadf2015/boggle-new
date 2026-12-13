'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  useGameFeedback,
  type FeedbackRating,
  type UseGameFeedbackArgs,
} from '@/hooks/useGameFeedback';
import type { FeedbackAnswer, FeedbackPrompt } from '@/lib/feedback/sendFeedbackNote';
import { FeedbackNoteStep } from './FeedbackNoteStep';

/**
 * GameFeedback — compact "how was that?" card for end-of-game surfaces.
 *
 * One tap on an emoji reports sentiment to PostHog as `game_feedback` (tagged
 * with the surface), then collapses into a brief thank-you. Dismissible. The
 * shared anti-annoyance budget (see useGameFeedback / feedbackThrottle) means a
 * player sees this at most once every few days, never on their first game, and
 * never twice for the same surface in a session. CSS-only entrance keeps the
 * unit test- and bundle-light.
 *
 * On a player's first game in a mode it asks "was it clear how to play?"
 * instead. Either answer can open one optional line for the player to say
 * why (never on class rounds: students don't get a free-text box).
 */

const RATINGS: ReadonlyArray<{ key: FeedbackRating; emoji: string; labelKey: string }> = [
  { key: 'bad', emoji: '😕', labelKey: 'gameFeedback.bad' },
  { key: 'ok', emoji: '😐', labelKey: 'gameFeedback.ok' },
  { key: 'great', emoji: '🤩', labelKey: 'gameFeedback.great' },
];

export type GameFeedbackProps = UseGameFeedbackArgs;

export const GameFeedback: React.FC<GameFeedbackProps> = (props) => {
  const { t } = useLanguage();
  const { shouldShow, kind, recordRating, recordClarity, dismiss } = useGameFeedback(props);
  const [phase, setPhase] = useState<'prompt' | 'note' | 'thanks'>('prompt');
  const [note, setNote] = useState<{ prompt: FeedbackPrompt; answer: FeedbackAnswer; key: string } | null>(null);
  const [hidden, setHidden] = useState(false);

  if (!shouldShow || hidden) return null;

  const thank = () => {
    setPhase('thanks');
    if (typeof window !== 'undefined') {
      window.setTimeout(() => setHidden(true), 1600);
    }
  };

  const askWhy = (prompt: FeedbackPrompt, answer: FeedbackAnswer, key: string) => {
    if (props.surface === 'class_round') return thank();
    setNote({ prompt, answer, key });
    setPhase('note');
  };

  const handleRate = (rating: FeedbackRating) => {
    recordRating(rating);
    askWhy('rating_followup', rating, rating === 'great' ? 'gameFeedback.note.greatPrompt' : 'gameFeedback.note.badPrompt');
  };

  const handleClarity = (clear: boolean) => {
    recordClarity(clear);
    if (clear) return thank();
    askWhy('clarity', 'unclear', 'gameFeedback.clarity.notePrompt');
  };

  const handleDismiss = () => {
    dismiss();
    setHidden(true);
  };

  return (
    <div
      data-testid="game-feedback"
      className="relative border-2 border-black rounded-neo bg-neo-navy-light shadow-hard-sm px-4 py-3 animate-neo-pop"
    >
      {phase === 'prompt' ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="font-neo-body font-semibold text-neo-white text-sm">
              {t(kind === 'clarity' ? 'gameFeedback.clarity.prompt' : 'gameFeedback.prompt')}
            </span>
            <button
              type="button"
              aria-label={t('gameFeedback.dismiss')}
              onClick={handleDismiss}
              className="shrink-0 w-7 h-7 flex items-center justify-center rounded-neo text-neo-white hover:text-neo-white hover:bg-neo-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {kind === 'clarity' ? (
            <div className="mt-2 flex items-center justify-center gap-3">
              {([true, false] as const).map((clear) => (
                <button
                  key={String(clear)}
                  type="button"
                  onClick={() => handleClarity(clear)}
                  className="min-h-11 px-4 font-neo-body text-sm font-bold border-2 border-black rounded-neo bg-neo-navy text-neo-white shadow-hard-sm hover:shadow-hard active:shadow-hard-pressed transition"
                >
                  {t(clear ? 'gameFeedback.clarity.yes' : 'gameFeedback.clarity.no')}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-2 flex items-center justify-center gap-3">
              {RATINGS.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  aria-label={t(r.labelKey)}
                  onClick={() => handleRate(r.key)}
                  className="w-12 h-12 flex items-center justify-center text-2xl border-2 border-black rounded-neo bg-neo-navy shadow-hard-sm hover:shadow-hard active:shadow-hard-pressed hover:-translate-y-0.5 active:translate-y-0 transition"
                >
                  <span aria-hidden="true">{r.emoji}</span>
                </button>
              ))}
            </div>
          )}
        </>
      ) : phase === 'note' && note ? (
        <FeedbackNoteStep
          promptKey={note.key}
          context={{ prompt: note.prompt, answer: note.answer, surface: props.surface, gameMode: props.gameMode, role: 'player' }}
          onDone={() => setHidden(true)}
        />
      ) : (
        <div className="flex items-center justify-center gap-2 py-1">
          <span aria-hidden="true" className="text-xl">
            🎉
          </span>
          <span className="font-neo-body font-semibold text-neo-lime text-sm">
            {t('gameFeedback.thanks')}
          </span>
        </div>
      )}
    </div>
  );
};

export default GameFeedback;
