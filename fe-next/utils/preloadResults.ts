/**
 * Preloads critical results page chunks to avoid jank during score reveal.
 * Call when game timer reaches ≤10 seconds.
 *
 * Each import() is idempotent — calling it on an already-loaded module
 * returns the cached module instantly (no duplicate network requests).
 */

import { importOptional } from '@/lib/deploy/optionalImport';

let preloaded = false;

export function preloadResultsChunks(): void {
  if (preloaded) return;
  preloaded = true;

  // Core results layout and content
  void importOptional(() => import('@/components/multiplayer/results/MpResultsDetails'));
  void importOptional(() => import('@/components/results/ResultsModals'));
  void importOptional(() => import('@/components/results/ResultsWinnerBanner'));
}
