/**
 * Classic Unplugged LIVE — shared-screen miss-gap; teacher submits answers.
 *
 * Kahoot Classic:Unplugged foil (asymmetry left after #1047 Team Tiles):
 * miss-gap words on the projector; class or teams discuss; teacher reveals and
 * submits consensus. No student devices. Finish reuses UnpluggedFinishCard +
 * #1045 grade passback (class cleared/total).
 *
 * Layout: `fixed inset-0 overflow-hidden` (same projector contract as Unplugged).
 */
'use client';

import { useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useMasterMute } from '@/hooks/useMasterMute';
import type { ClassGapSharePayload } from '@/lib/education/classGapShare';
import { UNPLUGGED_FIRE_STREAK } from '@/lib/education/classicUnpluggedGame';
import { UnpluggedFinishCard } from './unplugged/UnpluggedFinishCard';
import { UnpluggedHud } from './unplugged/UnpluggedHud';
import { UnpluggedEmptyScreen } from './unplugged/UnpluggedEmptyScreen';
import { UnpluggedMissGapTools } from './unplugged/UnpluggedMissGapTools';
import { useGradePassbackHref } from './unplugged/useGradePassbackHref';
import type { UnpluggedMood } from './unplugged/UnpluggedMascot';
import { ClassicUnpluggedStage } from './classicUnplugged/ClassicUnpluggedStage';
import { useClassicUnpluggedRun } from './classicUnplugged/useClassicUnpluggedRun';

export interface ClassicUnpluggedLiveProps {
  payload: ClassGapSharePayload;
  educationHref?: string;
}

export function ClassicUnpluggedLive({
  payload,
  educationHref,
}: ClassicUnpluggedLiveProps) {
  const { t, language } = useLanguage();
  const words = payload.missedWords;
  const run = useClassicUnpluggedRun(words);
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
      t('education.results.classicUnpluggedProgress', {
        current: words.length === 0 ? 0 : Math.min(run.state.index + 1, words.length),
        total: words.length,
      }),
    [t, words.length, run.state.index],
  );

  if (words.length === 0) {
    return (
      <UnpluggedEmptyScreen
        payload={payload}
        homeHref={homeHref}
        testId="classic-unplugged-live"
        exitLabel={t('education.results.classicUnpluggedExit')}
      />
    );
  }

  return (
    <div
      data-testid="classic-unplugged-live"
      data-phase={run.state.phase}
      className="fixed inset-0 z-40 overflow-hidden bg-neo-navy edu-sky:bg-edu-page flex flex-col"
    >
      <UnpluggedHud
        lesson={lesson}
        teacher={payload.teacher}
        progressLabel={progressLabel}
        scoreLabel={t('education.results.classicUnpluggedClassScore')}
        score={run.state.score}
        streak={run.state.streak}
        streakLabel={t('education.results.unpluggedGameStreak')}
        mood={mood}
        mascotAlt={t('education.results.classicUnpluggedMascotAlt')}
        homeHref={homeHref}
        exitLabel={t('education.results.classicUnpluggedExit')}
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
                ? 'education.results.classicUnpluggedPerfectHeadline'
                : 'education.results.classicUnpluggedWinHeadline',
            )}
            subline={t(
              run.perfect
                ? 'education.results.classicUnpluggedPerfectSub'
                : 'education.results.classicUnpluggedWinSub',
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
              scoreLabel: t('education.results.classicUnpluggedClassScore'),
              playAgain: t('education.results.classicUnpluggedPlayAgain'),
              mascotAlt: t('education.results.classicUnpluggedMascotWinAlt'),
              perfectBadge: t('education.results.unpluggedGamePerfectBadge'),
              gradePassback: t('education.results.unpluggedGradePassbackOpen'),
            }}
          />
        ) : (
          <ClassicUnpluggedStage
            state={run.state}
            word={run.word}
            reducedMotion={run.reducedMotion}
            onChooseTeams={run.chooseTeams}
            onReveal={run.reveal}
            onSubmit={run.submit}
            labels={{
              chooseMode: t('education.results.classicUnpluggedChooseMode'),
              classMode: t('education.results.classicUnpluggedClassMode'),
              teamLabel: (n) => t('education.results.classicUnpluggedTeamName', { number: n }),
              activeTeam: t('education.results.classicUnpluggedActiveTeam', {
                number: run.state.activeTeam + 1,
              }),
              discussHint: t('education.results.classicUnpluggedDiscussHint'),
              reveal: t('education.results.classicUnpluggedReveal'),
              submitGotIt: t('education.results.classicUnpluggedSubmitGotIt'),
              submitNotYet: t('education.results.classicUnpluggedSubmitNotYet'),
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
