'use client';

/**
 * The /education/live projector at round end: the staged podium and winner on the wide side; the class's numbers, the
 * words it missed and what the teacher does next beside them. The boss verdict tops the wall after a boss round.
 *
 * No Teacher Pro ask that sells here: this wall only exists mid-session, and mid-class taps never converted
 * (ur-audit 2026-11-17). The ask is post-class: Teacher Home when no game is live, the class summary, the weekly digest.
 *
 * Mounts only in the host tree, so no student sees the report; z-[75] clears the lobby's z-[65]. Painted from frame
 * one: the reveal only swaps what is written inside (Class 5). Sized off its own size container, so a preview frame or
 * a zoomed TV lays out like the wall.
 */
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, Target } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import type { ClassroomTvResultsScreenProps } from '@/host/components/tv-results/ClassroomTvResultsScreen';
import { BossOutcomeCard } from '@/components/education/boss/BossOutcomeCard';
import { BossTryResultCard } from '@/components/education/boss/BossTryResultCard';
import { LessonPlanPrompt } from '@/components/education/LessonPlanPrompt';
import { ClassPulse } from '@/components/education/results/ClassPulse';
import { ClassStreakCue } from '@/components/education/results/ClassStreakCue';
import { FreeRoundReport } from '@/components/education/results/FreeRoundReport';
import { HardestWordsInsight } from '@/components/education/results/HardestWordsInsight';
import { isRehearsalRound } from '@/components/education/results/isPracticeRound';
import { MissedWordsList } from '@/components/education/results/MissedWordsList';
import { ParentShareLink } from '@/components/education/results/ParentShareLink';
import { PostGameKeepProStrip } from '@/components/education/results/PostGameKeepProStrip';
import { PostGameTeacherProOffer } from '@/components/education/results/PostGameTeacherProOffer';
import { ReportPdfExportButton } from '@/components/education/results/ReportPdfExportButton';
import { reteachPanelWords } from '@/components/education/results/reteachPanelModel';
import { roundHardestWords } from '@/components/education/results/roundHardestWords';
import { StrugglePreview } from '@/components/education/results/StrugglePreview';
import { TeacherInviteNudge, showTeacherInvite } from '@/components/education/results/TeacherInviteNudge';
import { trackReteachStarted } from '@/components/education/results/trackResultsAction';
import { TvCoveragePanel } from '@/components/education/results/TvCoveragePanel';
import { TvRecapHeader } from '@/components/education/results/TvRecapHeader';
import { buildTvRecap } from '@/components/education/results/tvRecapModel';
import { useIsPhoneRecap } from '@/components/education/results/useIsPhoneRecap';
import { useRoundEndReveal } from '@/components/education/results/useRoundEndReveal';
import { CertificatesLink } from '@/components/teacher/certificates/CertificatesLink';
import { buildClassWinShare, CLASS_WIN_FALLBACK } from '@/lib/education/classWinShare';
import { isRevealed } from '@/lib/education/roundEndStage';
import { classSwept } from '@/lib/education/roundEndSweep';
import { noteTeacherClassDay } from '@/lib/feedback/feedbackThrottle';
import { useOverlayQuietZoneClaim } from '@/lib/overlayQuietZone';
import { cn } from '@/lib/utils';
import { useClassroomBossStore } from '@/stores/classroomBossStore';
import { getSharedSocketIfExists } from '@/utils/SocketContext';
import { PRIMARY_BUTTON, type Translate } from './eduLiveStyles';
import { reteachVerdict, studentsUnderHalf } from './eduReteachModel';
import { HostResultsActions, PRIMARY_SIZE, QUIET_BUTTON, ShareClassWinButton } from './HostResultsActions';
import { hostResultsLayout } from './hostResultsLayout';
import { HostResultsStage } from './HostResultsStage';
import { KeepOpenHomework } from './KeepOpenHomework';
import { ReteachStatusNote } from './ReteachStatusNote';
import { useReteachRound } from './useReteachRound';

type FallbackTranslate = (key: string, fallback: string, params?: Record<string, string | number>) => string;

/** The surface's own `t` may be a (key, params) wrapper that drops a third argument; the context's `t` takes a fallback and params. */
function useFallbackTranslate(t: Translate): { tf: FallbackTranslate; language: string } {
  const { t: contextT, language } = useLanguage();
  const tf: FallbackTranslate = (key, fallback, params) =>
    typeof contextT === 'function' ? (contextT as unknown as FallbackTranslate)(key, fallback, params) : t(key, params);
  return { tf, language };
}

const HIDE_ON_SHORT_WALL = '[@container_results_(height<56.25rem)]:hidden';

export function EduHostResults({ summary, players, t, onRematch, onClose, onExitRoom, gameCode: roomCode, socket }: ClassroomTvResultsScreenProps) {
  useOverlayQuietZoneClaim(true, 'classroom-host-results');
  const { tf, language } = useFallbackTranslate(t);
  const phone = useIsPhoneRecap();
  const searchParams = useSearchParams();
  const gameCode = roomCode || (searchParams?.get('room') ?? null);
  const bossStatus = useClassroomBossStore((s) => s.view?.status);
  const pro = useTeacherPro();
  const plan = pro.loading ? null : pro.hasPro ? 'pro' : 'free';

  const recap = buildTvRecap(summary, players, t);
  const { outcome, landed, stats } = recap;
  const students = stats?.students ?? 0;
  const hasWords = summary.totalWords > 0;
  const practice = isRehearsalRound(players, searchParams?.get('practice') === '1' || undefined);
  /** Real students played: only then is there a class to report on, reward or share. */
  const classPlayed = students > 0 && !practice;
  const stage = useRoundEndReveal(outcome.celebrate);

  const missed = reteachPanelWords(summary);
  const practiceLeads = !!onRematch && missed.length > 0;
  const layout = hostResultsLayout({ ...recap, bossStatus, phone, practiceLeads });
  const { bossOver, hasStage, numbersUnderWinner, fillSide } = layout;

  const reteach = useReteachRound({ gameCode, socket: socket ?? getSharedSocketIfExists(), onApplied: () => onRematch?.() });
  const reteachPending = reteach.status === 'pending';
  const startPractice = () => {
    trackReteachStarted({ surface: 'projector', words: missed.length, plan: pro.hasPro ? 'pro' : 'free' });
    reteach.replay(missed.map((w) => w.word));
  };

  // A real class round on this device: counts toward asking the teacher, later and on Home, how class went.
  useEffect(() => {
    if (classPlayed) noteTeacherClassDay();
  }, [classPlayed]);

  const neverPlaced = new Set((summary.neverPlacedWords ?? []).map((w) => w.toLowerCase()));
  const swept = classSwept({
    totalWords: summary.totalWords,
    classFoundCount: summary.classFoundCount,
    neverPlacedCount: summary.neverPlacedWords ? neverPlaced.size : undefined,
  });
  // Only a round where lesson words landed can name its hardest ones honestly.
  const hardest = landed ? roundHardestWords(summary) : [];
  const classWin = practice
    ? null
    : buildClassWinShare({ summary, players, gameCode, locale: language, t: (key, params) => tf(key, CLASS_WIN_FALLBACK[key] ?? key, params) });
  const freeReport = plan === 'free' && !practice && hasWords;
  const proReport = plan === 'pro' && hasWords;
  const round = { gameMode: summary.gameMode ?? 'classic', coverage: summary.coverage, masteryByPlayer: summary.masteryByPlayer, hostName: summary.teacherName };

  const numbers = stats ? (
    <div className={cn(bossOver && HIDE_ON_SHORT_WALL)}>
      <ClassPulse stats={stats} active={outcome.celebrate && isRevealed(1, stage)} size={phone ? 'card' : 'projector'} t={t} />
    </div>
  ) : null;

  return (
    <div
      data-testid="edu-host-results"
      data-round-end-stage={stage}
      data-outcome={outcome.kind}
      className="fixed inset-0 z-[75] flex flex-col gap-2 overflow-hidden bg-edu-page px-3 pb-3 pt-4 text-edu-ink [container:results_/_size] lg:gap-4 lg:px-8 lg:pb-6 lg:pt-6"
    >
      <BossOutcomeCard size="tv" density="compact" className="shrink-0 rounded-neo-xl border-[3px] border-edu-line shadow-edu-lip" />
      <TvRecapHeader
        title={!hasStage ? null : t(outcome.celebrate ? 'education.results.podium.title' : outcome.kind === 'empty' ? 'eduLive.results.emptyTitle' : 'eduLive.results.lineupTitle')}
        lessonNames={summary.lessonNames ?? []}
      />

      <div data-testid="edu-host-results-scroll" className="-mx-3 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 [scrollbar-width:thin] @5xl/results:mx-0 @5xl/results:px-0">
        <div className="grid grid-cols-1 gap-2 @5xl/results:min-h-0 @5xl/results:flex-1 @5xl/results:grid-cols-5 @5xl/results:gap-5 @[96rem]/results:grid-cols-3">
          {hasStage && (
            <HostResultsStage recap={recap} layout={layout} summary={summary} stage={stage} swept={swept} bossEscaped={bossStatus === 'escaped'} phone={phone} practice={practice} t={t}>
              {numbersUnderWinner && numbers}
            </HostResultsStage>
          )}

          <div className={cn('flex flex-col gap-2 @5xl/results:min-h-0 @5xl/results:gap-3 @[96rem]/results:gap-4 [&>*]:shrink-0', hasStage ? '@5xl/results:col-span-2 @[96rem]/results:col-span-1' : '@5xl/results:col-span-5 @5xl/results:mx-auto @5xl/results:w-full @5xl/results:max-w-4xl @[96rem]/results:col-span-3')}>
            {/* After a rehearsal the next step is the real class, so planning it leads the column, above the replay buttons. */}
            {summary.classroomId && practice ? <LessonPlanPrompt classroomId={summary.classroomId} className="@max-[64rem]/results:order-first" /> : null}
            {!numbersUnderWinner && numbers}
            <ClassStreakCue classroomId={practice ? undefined : summary.classroomId} revealed={isRevealed(1, stage)} t={tf} />
            {hasWords && missed.length === 0 && (
              <TvCoveragePanel
                summary={summary}
                players={players}
                neverPlaced={neverPlaced}
                stage={stage}
                pointsWithoutLesson={!landed && outcome.celebrate}
                phone={phone}
                maxChips={bossOver ? 6 : 9}
                verdict={reteachVerdict(summary).kind}
                practice={practice}
                t={t}
              />
            )}
            {/* The words the class missed lead, with the one primary that practices exactly them. */}
            <div className={cn('flex flex-col gap-2 @max-[64rem]/results:order-first @5xl/results:gap-3 [&>*]:shrink-0', fillSide && '@5xl/results:flex-1')}>
              {missed.length === 0 && hardest.length > 0 && (
                <div data-testid="edu-results-hardest" className="flex flex-col gap-2">
                  <HardestWordsInsight words={hardest} t={t} />
                </div>
              )}
              <MissedWordsList
                words={missed}
                maxChips={bossOver ? 6 : fillSide ? 14 : 8}
                fill={fillSide}
                title={practice ? t('eduLive.results.practice.missedTitle') : tf('eduLiveRoom.hostResults.missedTitle', 'Words your class missed')}
                t={t}
              >
                {practiceLeads && (
                  <>
                    <button
                      type="button"
                      data-testid="edu-replay-missed"
                      data-results-primary=""
                      disabled={reteachPending}
                      aria-busy={reteachPending}
                      onClick={startPractice}
                      className={cn(PRIMARY_BUTTON, PRIMARY_SIZE)}
                    >
                      {reteachPending ? <Loader2 className="size-[0.9em] animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Target className="size-[0.9em]" aria-hidden="true" />}
                      {tf('eduLiveRoom.hostResults.practiceWords', 'Practice these words ({count})', { count: missed.length })}
                    </button>
                    <ReteachStatusNote status={reteach.status} onRestoreFull={reteach.restoreFull} t={t} />
                  </>
                )}
              </MissedWordsList>
              <HostResultsActions t={t} onRematch={onRematch} onClose={onClose} onExitRoom={onExitRoom} practiceLeads={practiceLeads}>
                {classWin && (
                  <ShareClassWinButton share={classWin} label={tf('brag2.classWin.button', 'Share class win')} copied={tf('brag2.classWin.copied', 'Link copied')} />
                )}
                {classPlayed && summary.classroomId && gameCode && (
                  <CertificatesLink language={language} classroomId={summary.classroomId} gameCode={gameCode} label={tf('teacher.certificates.open', 'Print certificates')} className={cn(QUIET_BUTTON, 'basis-auto')} />
                )}
                {classPlayed && pro.hasPro && <ParentShareLink language={language} label={tf('eduLiveRoom.hostResults.shareParents', 'Share with parents')} />}
                {classPlayed && proReport && <ReportPdfExportButton language={language} summary={summary} players={players} />}
                {freeReport && <FreeRoundReport language={language} summary={summary} underHalf={studentsUnderHalf(summary)} round={round} />}
              </HostResultsActions>
              {classPlayed && summary.classroomId && summary.lessonIds?.[0] ? (
                <KeepOpenHomework classroomId={summary.classroomId} lessonId={summary.lessonIds[0]} />
              ) : null}
              <BossTryResultCard />
              {freeReport && (
                <>
                  <PostGameTeacherProOffer language={language} classroomId={summary.classroomId} missedWords={missed.filter((w) => !w.notOnBoard).map((w) => w.word)} />
                  {/* Inside the free window the offer above stays hidden; this one line asks once the class has played. */}
                  <PostGameKeepProStrip students={students} practice={practice} />
                </>
              )}
            </div>
            {proReport && (
              <div className={cn((bossOver || phone) && HIDE_ON_SHORT_WALL)}>
                <StrugglePreview masteryByPlayer={summary.masteryByPlayer ?? {}} teacherName={summary.teacherName ?? ''} language={language} t={t} round={round} />
              </div>
            )}
            {plan === 'pro' && showTeacherInvite(outcome.celebrate, students) && (
              <div className={HIDE_ON_SHORT_WALL}>
                <TeacherInviteNudge students={students} language={language} whatsapp={phone} compact={phone} t={t} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EduHostResults;
