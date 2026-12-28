'use client';

import { useRef, useState, type ReactNode } from 'react';
import { m } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { DailyScoreboard } from '@/components/daily/results/DailyScoreboard';
import { DailyRivalsBlock } from '@/components/daily/results/DailyRivalsBlock';
import { DailyResultsHook } from '@/components/daily/results/DailyResultsHook';
import { DailyRevealProvider, useDailyReveal } from '@/components/daily/results/reveal/DailyRevealContext';
import { REVEAL } from '@/components/daily/results/reveal/revealSequence';
import { DailyResultsHero, type DailyResultsStat } from '@/components/daily/results/DailyResultsHero';
import { NextQuestCta } from '@/components/daily/results/NextQuestCta';
import { connectionsPrimaryPath } from '@/lib/connections/primaryPath';
import { DailyGuestNameSlot } from '@/components/daily/results/DailyGuestNameSlot';
import ResultsBannerSlot from '@/components/ads/ResultsBannerSlot';
import type { LeaderboardRow } from '@/lib/connections/dailyClient';
import type { ConnectionPuzzle } from '@/lib/connections/types';
import { GameFeedback } from '@/components/feedback/GameFeedback';
import BridgeShareRow from './BridgeShareRow';
import DailyAnswerKey from './DailyAnswerKey';
import ConnectionsLeaderboard from './ConnectionsLeaderboard';

export interface ConnectionsDailyResultsProps {
  outcome: 'win' | 'loss' | 'done';
  headline: string;
  eyebrow?: ReactNode;
  score: number;
  stats: DailyResultsStat[];
  /** Outcome strip inside the hero: the chain tiles, or the finished pyramid. */
  meter: ReactNode;
  /** Fresh finish only — a same-day revisit opens quietly. */
  celebrate: boolean;
  shareText: string;
  onShareClick?: (method: 'native' | 'copy') => void;
  /** Flavor-specific note under the next step (zero-solved encouragement, pyramid reveal). */
  body?: ReactNode;
  /** Score-save problems, under the next step. */
  notice?: ReactNode;
  /** Lifetime rank + week strip. */
  progressSlot?: ReactNode;
  answerKey: { puzzles: readonly ConnectionPuzzle[]; solvedIndices: ReadonlySet<number> };
  ctaSource: string;
  /** The 5-riddle chain has a shared board; the pyramid does not. */
  leaderboard?: { rows: LeaderboardRow[]; rank: number | null; totalPlayers: number; loading: boolean };
}

/** The outcome strip is laid across like a bridge deck, from the start edge, on the stamp beat. */
function BridgeLay({ children }: { children: ReactNode }) {
  const reveal = useDailyReveal();
  if (!reveal.active) return <>{children}</>;
  const laid = reveal.stage >= REVEAL.stamp;
  return (
    <m.div
      className="ltr:origin-left rtl:origin-right"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: laid ? 1 : 0 }}
      transition={reveal.skipped ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 22 }}
    >
      {children}
    </m.div>
  );
}

/** Both Word Bridge daily flavors end here, in the shared daily scoreboard layout. */
export default function ConnectionsDailyResults({
  outcome,
  headline,
  eyebrow,
  score,
  stats,
  meter,
  celebrate,
  shareText,
  onShareClick,
  body,
  notice,
  progressSlot,
  answerKey,
  ctaSource,
  leaderboard,
}: ConnectionsDailyResultsProps) {
  const { t, language } = useLanguage();
  const [renamedTo, setRenamedTo] = useState<string | null>(null);
  // The board hides identities, so the guest's own row is found by their rank.
  const rows =
    leaderboard && renamedTo && leaderboard.rank != null
      ? leaderboard.rows.map((r) => (r.rank_position === leaderboard.rank ? { ...r, display_name: renamedTo } : r))
      : leaderboard?.rows;

  const shareRef = useRef<HTMLDivElement>(null);

  const hero = (
    <DailyResultsHero
      mode="connections"
      outcome={outcome}
      headline={headline}
      eyebrow={eyebrow}
      score={score}
      scoreLabel={t('connections.score')}
      stats={stats}
      meter={<BridgeLay>{meter}</BridgeLay>}
      rank={leaderboard ? { position: leaderboard.rank, total: leaderboard.totalPlayers } : null}
      celebrate={celebrate}
    >
      <div ref={shareRef}>
        <BridgeShareRow shareText={shareText} onShareClick={onShareClick} />
      </div>
    </DailyResultsHero>
  );

  const board = (
    <>
      <DailyGuestNameSlot t={t} rank={leaderboard?.rank} totalPlayers={leaderboard?.totalPlayers} onRenamed={setRenamedTo} />
      {leaderboard && (
        <div data-testid="connections-leaderboard" className="mt-3">
          <ConnectionsLeaderboard
            rows={rows ?? leaderboard.rows}
            ownRank={leaderboard.rank}
            totalPlayers={leaderboard.totalPlayers}
            loading={leaderboard.loading}
          />
        </div>
      )}
    </>
  );

  return (
    <DailyRevealProvider celebrate={celebrate}>
      <DailyScoreboard
        testId="connections-daily-results"
        className="pb-6 pt-2"
        hero={hero}
        rivals={<DailyRivalsBlock justFinished="connections" />}
        primary={
          <NextQuestCta
            justFinished="connections"
            currentLanguage={language}
            source={ctaSource}
            continueHref={connectionsPrimaryPath(language)}
            // Share stays on the hero row. Once the day is clear, continueHref
            // is the way forward; this only fires if that href is absent.
            onAllClearShare={() => shareRef.current?.querySelector('button')?.click()}
          />
        }
        guestAsk={{ counted: answerKey.solvedIndices.size > 0 }}
        hook={
          <DailyResultsHook mode="connections" score={score}>
            {notice}
            {body}
            {/* Fresh finish only: a same-day revisit never asks. */}
            {celebrate && <GameFeedback surface="daily" eligible gameMode="connections" language={language} throttleKey={ctaSource} />}
          </DailyResultsHook>
        }
        board={board}
        folds={[
          {
            id: 'answers',
            title: t('connections.daily.answerKey'),
            body: (
              <DailyAnswerKey
                puzzles={answerKey.puzzles}
                solvedIndices={answerKey.solvedIndices}
                title={t('connections.daily.answerKey')}
                isRTL={language === 'he'}
              />
            ),
          },
          { id: 'progress', title: t('daily.journeyProgress'), body: progressSlot },
        ]}
        footer={<ResultsBannerSlot placement="daily-complete" />}
      />
    </DailyRevealProvider>
  );
}
