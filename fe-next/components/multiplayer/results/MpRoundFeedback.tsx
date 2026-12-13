'use client';

import { GameFeedback } from '@/components/feedback/GameFeedback';
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * The end-of-round feedback card on multiplayer results (surface mp_round).
 * MP results never asked before: the modal path in ResultsModals was never
 * wired here. Asks from the player's second MP game this visit on, so they
 * have settled in; the shared throttle keeps it to one ask every few days across the app.
 * Classroom rounds stay out (the caller skips them).
 */
export function MpRoundFeedback({ mode, gameCode, sessionGame }: { mode?: string; gameCode?: string; sessionGame: number }) {
  const { language } = useLanguage();
  return (
    <div data-testid="mp-round-feedback" className="w-full" onPointerDown={(e) => e.stopPropagation()}>
      <GameFeedback
        surface="mp_round"
        eligible={sessionGame >= 2}
        gameMode={mode}
        language={language}
        throttleKey={gameCode}
      />
    </div>
  );
}

export default MpRoundFeedback;
