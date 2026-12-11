'use client';

import dynamic from 'next/dynamic';
import { Share2, Swords } from 'lucide-react';
import type { BestMissedWord } from '@/components/results/bestMissedWord';
import { WordShowdownPanel, type WordShowdownPanelProps } from './WordShowdownPanel';

const MmrChangeBadge = dynamic(() => import('@/components/results/MmrChangeBadge'), { ssr: false });

type TFn = (key: string, params?: Record<string, string | number>) => string;

interface Props {
  /** Series final only: the live friend challenge. */
  onChallenge?: () => void;
  /** Share my result (brag link, or the room share sheet). */
  onShare?: () => void;
  allPlayerWords: WordShowdownPanelProps['allPlayerWords'];
  username?: string;
  bestMissed: BestMissedWord | null;
  hideOutcome: boolean;
  mode?: string;
  playerCount: number;
  t: TFn;
}

/** What used to crowd the first results screen, now first in DETAILS: share, challenge, rating change and the words only I found. */
export function MpDetailsExtras({ onChallenge, onShare, allPlayerWords, username, bestMissed, hideOutcome, mode, playerCount, t }: Props) {
  return (
    <div className="flex flex-col gap-3 mb-3">
      {(onShare || onChallenge) && (
        <div className="flex gap-2">
          {onShare && (
            <button
              type="button"
              data-testid="mp-results-share"
              onClick={onShare}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-neo-cyan bg-neo-navy-light px-4 py-3 font-neo-display font-bold uppercase text-neo-cyan"
            >
              <Share2 aria-hidden="true" className="w-5 h-5" />
              {t('mpUi.results.share')}
            </button>
          )}
          {onChallenge && (
            <button
              type="button"
              data-testid="mp-results-challenge"
              onClick={onChallenge}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-neo-pink bg-neo-navy-light px-4 py-3 font-neo-display font-bold uppercase text-neo-pink"
            >
              <Swords aria-hidden="true" className="w-5 h-5" />
              {t('mpUi.results.challenge')}
            </button>
          )}
        </div>
      )}
      {username && (
        <div className="empty:hidden" data-testid="mp-mmr-change">
          <MmrChangeBadge username={username} />
        </div>
      )}
      {username && (
        <WordShowdownPanel
          allPlayerWords={allPlayerWords}
          username={username}
          bestMissed={bestMissed}
          hideOutcome={hideOutcome}
          mode={mode}
          playerCount={playerCount}
          t={t}
        />
      )}
    </div>
  );
}
