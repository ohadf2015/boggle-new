'use client';

import React, { type ReactNode, type Ref } from 'react';
import { GameShell, ShellKeysCard } from '@/components/game/shell';
import WordWheelRankLadder from '../WordWheelRankLadder';
import WordWheelLiveRanks from '../WordWheelLiveRanks';
import { useWheel3dView } from '../wheel3d/wheel3dContext';
import type { RivalScore } from './useWheelRivals';

type T = (key: string, params?: Record<string, string | number>) => string;

interface WordWheelFrameProps {
  t: T;
  /** Mounted inside a host frame that owns the desktop rails (MP desktop shell): no shell of its own. */
  embedded: boolean;
  inShell: boolean;
  hideCompetitive: boolean;
  score: number;
  thresholds: number[];
  rivals: RivalScore[];
  mascotRailRef: Ref<HTMLDivElement>;
  foundWords: ReactNode;
  children: ReactNode;
}

/** The wheel's desktop frame: standings rail, play stage, found-words rail. On phones the shell is layout-transparent. */
export default function WordWheelFrame({
  t, embedded, inShell, hideCompetitive, score, thresholds, rivals, mascotRailRef, foundWords, children,
}: WordWheelFrameProps) {
  const { on: is3d } = useWheel3dView();
  if (embedded) return <>{children}</>;
  return (
    <GameShell
      mode="wheel"
      accent="lime"
      scene={is3d}
      left={inShell ? (
        <>
          <div className="min-h-0 flex-1 overflow-hidden rounded-neo zone-panel-pink">
            {hideCompetitive ? (
              <div className="p-4">
                <WordWheelRankLadder t={t} score={score} thresholds={thresholds} rivals={rivals} variant="list" />
              </div>
            ) : (
              <WordWheelLiveRanks t={t} score={score} rivals={[...rivals].reverse()} />
            )}
          </div>
          <ShellKeysCard t={t} mascotStageRef={mascotRailRef} />
        </>
      ) : null}
      right={inShell ? <div className="h-full min-h-0 overflow-hidden rounded-neo zone-panel-lime">{foundWords}</div> : null}
    >
      {children}
    </GameShell>
  );
}
