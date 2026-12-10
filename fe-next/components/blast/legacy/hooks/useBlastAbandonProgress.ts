import { useEffect } from 'react';
import { updateActiveGameExtras } from '@/utils/abandonOnPagehide';

interface Args {
  enabled: boolean;
  wordsBeforeWave: number;
  waveWords: number;
  score: number;
}

/** Keeps a solo Blast run's word count and score on the pending abandon event. */
export function useBlastAbandonProgress({ enabled, wordsBeforeWave, waveWords, score }: Args): void {
  useEffect(() => {
    if (!enabled) return;
    updateActiveGameExtras({ words_found: wordsBeforeWave + waveWords, score });
  }, [enabled, wordsBeforeWave, waveWords, score]);
}
