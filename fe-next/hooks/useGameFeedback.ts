import { useEffect, useRef, useState, useCallback } from 'react';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { saveClassRoundRating } from '@/lib/education/classRoundRatingWrite';
import {
  noteGameSeen,
  canPromptGlobally,
  markPrompted,
  surfaceHandledThisSession,
  markSurfaceHandled,
  noteModeSeen,
} from '@/lib/feedback/feedbackThrottle';

/**
 * useGameFeedback — one-tap end-of-game sentiment capture, shared across surfaces.
 *
 * Reports the answer to PostHog as a single `game_feedback` event tagged with a
 * `surface`, so the nightly improvement loop can read all in-game sentiment with
 * one query. Anti-annoyance budget (global cooldown + min-games + per-surface
 * session de-dupe) lives in `lib/feedback/feedbackThrottle`.
 *
 * The caller supplies `eligible` — the surface-specific gate (e.g. for MP:
 * multiplayer + live room + not the series finale). The shared throttle decides
 * the rest.
 */

export type FeedbackSurface = 'mp_round' | 'singleplayer' | 'daily' | 'word_hunt' | 'class_round' | 'quick_play';

/**
 * What the card asks. `clarity` replaces the rating on a player's first
 * finished game in a mode ("was it clear how to play?"); `rating` otherwise.
 * Class rounds always rate: students get no free-text follow-ups.
 */
export type FeedbackKind = 'rating' | 'clarity';

export type FeedbackRating = 'bad' | 'ok' | 'great';

const RATING_VALUE: Record<FeedbackRating, 1 | 2 | 3> = { bad: 1, ok: 2, great: 3 };

export interface UseGameFeedbackArgs {
  surface: FeedbackSurface;
  /** Surface-specific eligibility gate, computed by the caller. */
  eligible: boolean;
  gameMode?: string;
  language?: string;
  /** Disambiguates the per-session de-dupe key (room code, session id, date…). */
  throttleKey?: string;
  /** Class attribution for the nightly digest. Omitted on non-class surfaces. */
  classroomId?: string;
  gameCode?: string;
  /** Signed-in student. Required to persist a class rating; never guessed. */
  studentId?: string;
}

export interface UseGameFeedbackResult {
  shouldShow: boolean;
  kind: FeedbackKind;
  recordRating: (rating: FeedbackRating) => void;
  /** Answer to the first-game-in-mode question. */
  recordClarity: (clear: boolean) => void;
  dismiss: () => void;
}

export function useGameFeedback({
  surface,
  eligible,
  gameMode,
  language,
  throttleKey,
  classroomId,
  gameCode,
  studentId,
}: UseGameFeedbackArgs): UseGameFeedbackResult {
  const [shouldShow, setShouldShow] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>('rating');
  const ran = useRef(false);

  // Decide visibility once per mount, after counting this game toward the
  // min-games gate. Done in an effect (not render) so the localStorage write is
  // a real side effect and SSR stays inert.
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    noteGameSeen();
    const firstInMode = noteModeSeen(gameMode);
    if (firstInMode && surface !== 'class_round') setKind('clarity');
    setShouldShow(
      eligible &&
        canPromptGlobally() &&
        !surfaceHandledThisSession(surface, throttleKey),
    );
    // Intentionally mount-only: eligibility is sampled at the moment the
    // end-of-game surface appears; later prop churn shouldn't pop the card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    markPrompted();
    markSurfaceHandled(surface, throttleKey);
    setShouldShow(false);
  }, [surface, throttleKey]);

  const recordRating = useCallback(
    (rating: FeedbackRating) => {
      markPrompted();
      markSurfaceHandled(surface, throttleKey);
      trackGrowthEvent('game_feedback', {
        surface,
        rating,
        ratingValue: RATING_VALUE[rating],
        gameMode,
        language,
        ...(classroomId ? { classroom_id: classroomId } : {}),
        ...(gameCode ? { game_code: gameCode } : {}),
      });
      if (surface === 'class_round') {
        void saveClassRoundRating({
          surface,
          studentId,
          classroomId,
          gameCode,
          rating,
        });
      }
    },
    [surface, throttleKey, gameMode, language, classroomId, gameCode, studentId],
  );

  const recordClarity = useCallback(
    (clear: boolean) => {
      markPrompted();
      markSurfaceHandled(surface, throttleKey);
      trackGrowthEvent('mode_clarity_feedback', { surface, clear, gameMode, language });
    },
    [surface, throttleKey, gameMode, language],
  );

  const dismiss = useCallback(() => {
    close();
  }, [close]);

  return { shouldShow, kind, recordRating, recordClarity, dismiss };
}

export default useGameFeedback;
