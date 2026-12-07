/**
 * Team Tiles Unplugged LIVE — miss-gap tileboard on the teacher screen.
 *
 * Kahoot Team Tiles foil: shared projector grid from last-session misses;
 * teams flip → word; teacher marks. No student devices. Finish reuses
 * UnpluggedFinishCard + #1045 grade passback (class cleared/total).
 *
 * Layout: `fixed inset-0 overflow-hidden` (same projector contract as Unplugged).
 */
'use client';

import { useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useMasterMute } from '@/hooks/useMasterMute';
import type { ClassGapSharePayload } from '@/lib/education/classGapShare';
import { UNPLUGGED_FIRE_STREAK } from '@/lib/education/teamTilesUnpluggedGame';
import { UnpluggedFinishCard } from './unplugged/UnpluggedFinishCard';
import { UnpluggedHud } from './unplugged/UnpluggedHud';
import { UnpluggedEmptyScreen } from './unplugged/UnpluggedEmptyScreen';
import { UnpluggedMissGapTools } from './unplugged/UnpluggedMissGapTools';
import { useGradePassbackHref } from './unplugged/useGradePassbackHref';
import type { UnpluggedMood } from './unplugged/UnpluggedMascot';
import { TeamTilesStage } from './teamTiles/TeamTilesStage';
import { useTeamTilesRun } from './teamTiles/useTeamTilesRun';

export interface TeamTilesUnpluggedLiveProps {
  payload: ClassGapSharePayload;
  educationHref?: string;
}

export function TeamTilesUnpluggedLive({
  payload,
  educationHref,
}: TeamTilesUnpluggedLiveProps) {
  const { t, language } = useLanguage();
  const words = payload.missedWords;
  const run = useTeamTilesRun(words);
  const mute = useMasterMute();

  const homeHref = educationHref || `/${payload.locale || language}/education`;
  const lesson = payload.lesson || t('education.results.title');
  const finished = run.state.phase === 'finished' && words.length > 0;

  const gradePassbackHref = useGradePassbackHref(payload, finished, run.state.cleared);

  const mood: UnpluggedMood = finished
    ? 'celebration'
    : run.state.streak >= UNPLUGGED_FIRE_STREAK
      ? 'onfire'
      : 'encouraging';

  const progressLabel = useMemo(
    () =>
      t('education.results.teamTilesProgress', {
        judged: run.state.judged,
        total: words.length,
      }),
    [t, words.length, run.state.judged],
  );

  if (words.length === 0) {
    return (
      <UnpluggedEmptyScreen
        payload={payload}
        homeHref={homeHref}
        testId="team-tiles-unplugged-live"
        exitLabel={t('education.results.teamTilesExit')}
      />
    );
  }

  return (
    <div
      data-testid="team-tiles-unplugged-live"
      data-phase={run.state.phase}
      className="fixed inset-0 z-40 overflow-hidden bg-neo-navy edu-sky:bg-edu-page flex flex-col"
    >
      <UnpluggedHud
        lesson={lesson}
        teacher={payload.teacher}
        progressLabel={progressLabel}
        scoreLabel={t('education.results.teamTilesClassScore')}
        score={run.state.score}
        streak={run.state.streak}
        streakLabel={t('education.results.unpluggedGameStreak')}
        mood={mood}
        mascotAlt={t('education.results.teamTilesMascotAlt')}
        homeHref={homeHref}
        exitLabel={t('education.results.teamTilesExit')}
        muted={mute.allMuted}
        muteLabel={mute.label}
        onToggleMute={mute.toggle}
        reducedMotion={run.reducedMotion}
      />

      <main className="flex-1 min-h-0 flex flex-col gap-2 sm:gap-3 p-2 sm:p-4">
        {finished ? (
          <UnpluggedFinishCard
            headline={t(
              run.perfect
                ? 'education.results.teamTilesPerfectHeadline'
                : 'education.results.teamTilesWinHeadline',
            )}
            subline={t(
              run.perfect
                ? 'education.results.teamTilesPerfectSub'
                : 'education.results.teamTilesWinSub',
              { cleared: run.state.cleared, total: words.length },
            )}
            perfect={run.perfect}
            cleared={run.state.cleared}
            total={words.length}
            bestStreak={run.state.bestStreak}
            score={run.state.score}
            reducedMotion={run.reducedMotion}
            onReplay={run.replay}
            gradePassbackHref={gradePassbackHref}
            labels={{
              clearedLabel: t('education.results.unpluggedGameCleared'),
              streakLabel: t('education.results.unpluggedGameBestStreak'),
              scoreLabel: t('education.results.teamTilesClassScore'),
              playAgain: t('education.results.teamTilesPlayAgain'),
              mascotAlt: t('education.results.teamTilesMascotWinAlt'),
              perfectBadge: t('education.results.unpluggedGamePerfectBadge'),
              gradePassback: t('education.results.unpluggedGradePassbackOpen'),
            }}
          />
        ) : (
          <TeamTilesStage
            state={run.state}
            word={run.word}
            reducedMotion={run.reducedMotion}
            onChooseTeams={run.chooseTeams}
            onFlip={run.flip}
            onJudge={run.judge}
            labels={{
              chooseTeams: t('education.results.teamTilesChooseTeams'),
              teamLabel: (n) => t('education.results.teamTilesTeamName', { number: n }),
              activeTeam: t('education.results.teamTilesActiveTeam', {
                number: run.state.activeTeam + 1,
              }),
              flipHint: t('education.results.teamTilesFlipHint'),
              faceDown: t('education.results.teamTilesFaceDown'),
              gotIt: t('education.results.teamTilesGotIt'),
              notYet: t('education.results.unpluggedGameNotYet'),
              letters: t('education.results.unpluggedGameLetters', {
                count: run.word.length,
              }),
            }}
          />
        )}

        <UnpluggedMissGapTools payload={payload} />
      </main>
    </div>
  );
}
