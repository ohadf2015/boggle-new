'use client';

import type { ReactNode } from 'react';
import type { ClassroomSummary } from '@/shared/types/classroom';
import { CelebrationLoop } from '@/components/education/results/CelebrationLoop';
import { ClassChest } from '@/components/education/results/ClassChest';
import { EmptyRoundCard } from '@/components/education/results/EmptyRoundCard';
import { PodiumStage } from '@/components/education/results/PodiumStage';
import type { TvRecap } from '@/components/education/results/tvRecapModel';
import { WinnerSpotlight } from '@/components/education/results/WinnerSpotlight';
import { ZeroRoundNote } from '@/components/education/results/ZeroRoundNote';
import { isRevealed, type RoundEndStage } from '@/lib/education/roundEndStage';
import { cn } from '@/lib/utils';
import type { Translate } from './eduLiveStyles';
import type { HostResultsLayout } from './hostResultsLayout';

interface HostResultsStageProps {
  recap: TvRecap;
  layout: HostResultsLayout;
  summary: ClassroomSummary;
  /** Reveal beat, from useRoundEndReveal. */
  stage: RoundEndStage;
  /** The class found every word; the chest already says so, so the winner bar drops its cue. */
  swept: boolean;
  /** The boss got away: the winner bar reads "top hitter", and there is no party. */
  bossEscaped: boolean;
  phone: boolean;
  practice: boolean;
  t: Translate;
  /** The class numbers, when they stand under the winner. */
  children: ReactNode;
}

/** The wide column of the wall: podium with the class chest, and the winner bar. */
export function HostResultsStage({ recap, layout, summary, stage, swept, bossEscaped, phone, practice, t, children }: HostResultsStageProps) {
  const { podium, outcome, landed, avatars } = recap;
  const revealed = isRevealed(1, stage);
  const winner = podium[0];

  return (
    <div className="relative flex flex-col gap-2 @5xl/results:col-span-3 @5xl/results:min-h-0 @5xl/results:gap-4 @[96rem]/results:col-span-2">
      <CelebrationLoop active={outcome.celebrate && revealed && layout.showPodium && !bossEscaped} className="z-10" />
      {layout.showEmpty && <EmptyRoundCard t={t} />}
      {layout.showPodium && (
        <>
          <PodiumStage
            entries={podium}
            muted={!outcome.celebrate}
            stage={stage}
            t={t}
            className={cn(phone && 'w-[min(100%,14rem)] @xl/results:w-[min(100%,24rem)]', layout.podiumWidth)}
          >
            {landed && <ClassChest found={summary.classFoundCount} total={summary.totalWords} open={revealed} tone="calm" t={t} />}
            {!outcome.celebrate && <ZeroRoundNote t={t} practice={practice} />}
          </PodiumStage>
          <WinnerSpotlight
            winner={{ username: winner.username, score: winner.score }}
            outcome={outcome.kind}
            leaders={outcome.leaders}
            avatars={avatars}
            active={revealed}
            cue={!swept}
            size={phone ? 'card' : 'projector'}
            tone="calm"
            practice={practice}
            t={t}
            className={cn('z-20 shrink-0', phone && layout.bossOver && 'hidden')}
          />
        </>
      )}
      {children}
    </div>
  );
}
