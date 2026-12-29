'use client';

import { BaseErrorBoundary } from '@/components/ErrorBoundaries';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { captureError } from '@/utils/sentry';
import { QuickModeAdapter } from './adapters/QuickModeAdapter';
import type { ChallengeInfo } from './useQuickChallenge';
import type { QuickRoundConfig, QuickRoundResult } from './types';

interface QuickRoundScreenProps {
  config: QuickRoundConfig;
  challenge: ChallengeInfo | null;
  onDone: (result: QuickRoundResult) => void;
  onQuit: () => void;
  /** Leaves a crashed board for a fresh one. */
  onNewRound: () => void;
}

/**
 * The board on screen. A throw inside a mode adapter is contained here (one
 * boundary for all four modes), so the player gets a way back and Sentry a report.
 */
export function QuickRoundScreen({ config, challenge, onDone, onQuit, onNewRound }: QuickRoundScreenProps) {
  const { t } = useLanguage();
  return (
    <BaseErrorBoundary
      onError={(err) => captureError(err, { feature: 'quick-play-round', mode: config.mode, seed: config.seed })}
      fallback={
        <div
          data-testid="quick-round-error"
          className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 bg-neo-navy p-6 text-center"
        >
          <p className="font-neo-display text-lg text-neo-white">{t('errors.errorHeading', "Let's Get You Back!")}</p>
          <Button
            press="chunky"
            variant="success"
            size="lg"
            data-testid="quick-round-error-retry"
            onClick={onNewRound}
            className="min-h-14 px-8 font-neo-display"
          >
            {t('common.retry', 'Try Again')}
          </Button>
        </div>
      }
    >
      <div className="relative flex min-h-0 flex-1 flex-col">
        {challenge && (
          <p
            data-testid="quick-score-to-beat"
            className="pointer-events-none absolute inset-x-3 top-2 z-20 rounded-full border-2 border-black bg-neo-cozy px-3 py-1 text-center font-neo-display text-xs font-bold text-black shadow-hard-sm"
          >
            {t('quickPlay.solo.challengeBanner', '{name}: {pct}% on this board. Beat it!', {
              name: challenge.challengerName || t('common.guest', 'A friend'),
              pct: String(challenge.challengerScorePct),
            })}
          </p>
        )}
        <QuickModeAdapter config={config} onDone={onDone} onQuit={onQuit} />
      </div>
    </BaseErrorBoundary>
  );
}
