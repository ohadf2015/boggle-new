'use client';

/**
 * The /education/live projector at round end: its own screen, built from the shared round-end pieces: the
 * staged podium, the winner bar, the class's numbers, the words the class missed, the boss verdict and the
 * free class insight (never after a bots-only practice round). NO Teacher Pro ask here: this wall only
 * exists mid-session and mid-class taps never converted (ur-audit 2026-11-17); the ask is post-class
 * (Teacher Home when no game is live, the class summary, the weekly digest).
 * Mounts only in the host tree, so no student sees the report or the upsell; z-[75] clears the lobby's
 * z-[65]. Dark-only and painted from frame one: the reveal only swaps what is written inside (Class 5).
 * One primary (Practice these words when the class missed some, else Play again), a quiet Play again under
 * practice, Next game and End game side by side in view (a teacher must never hunt for the exit), the rarer class-win share, certificates, Share with parents and PDF export under More, one Pro slot. Sized off its own size container, so a preview
 * frame or a zoomed TV lays out like the wall.
 */
import { useEffect, type ReactNode } from 'react';
import { Loader2, LogOut, PartyPopper, RotateCcw, Shuffle, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import posthog from '@/lib/analytics/lazyPosthog';
import { shareWithFallback } from '@/utils/shareWithFallback';
import { buildClassWinShare, CLASS_WIN_FALLBACK, type ClassWinShare } from '@/lib/education/classWinShare';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ClassroomTvResultsScreenProps } from '@/host/components/tv-results/ClassroomTvResultsScreen';
import { BossOutcomeCard } from '@/components/education/boss/BossOutcomeCard';
import { BossTryResultCard } from '@/components/education/boss/BossTryResultCard';
import { useClassroomBossStore } from '@/stores/classroomBossStore';
import { PodiumStage } from '@/components/education/results/PodiumStage';
import { ClassChest } from '@/components/education/results/ClassChest';
import { ClassStreakCue } from '@/components/education/results/ClassStreakCue';
import { WinnerSpotlight } from '@/components/education/results/WinnerSpotlight';
import { CelebrationLoop } from '@/components/education/results/CelebrationLoop';
import { ClassPulse } from '@/components/education/results/ClassPulse';
import { TvCoveragePanel } from '@/components/education/results/TvCoveragePanel';
import { TvRecapHeader } from '@/components/education/results/TvRecapHeader';
import { StrugglePreview } from '@/components/education/results/StrugglePreview';
import { MissedWordsList } from '@/components/education/results/MissedWordsList';
import { HardestWordsInsight } from '@/components/education/results/HardestWordsInsight';
import { roundHardestWords } from '@/components/education/results/roundHardestWords';
import { ParentShareLink } from '@/components/education/results/ParentShareLink';
import { reteachPanelWords } from '@/components/education/results/reteachPanelModel';
import { ClassReportButton } from '@/components/education/results/ClassReportButton';
import { ReportPdfExportButton } from '@/components/education/results/ReportPdfExportButton';
import { ResultsMoreTools } from '@/components/education/results/ResultsMoreTools';
import { ZeroRoundNote } from '@/components/education/results/ZeroRoundNote';
import { PostGameTeacherProOffer } from '@/components/education/results/PostGameTeacherProOffer';
import { PostGameKeepProStrip } from '@/components/education/results/PostGameKeepProStrip';
import { TeacherInviteNudge, showTeacherInvite } from '@/components/education/results/TeacherInviteNudge';
import { EmptyRoundCard } from '@/components/education/results/EmptyRoundCard';
import { useRoundEndReveal } from '@/components/education/results/useRoundEndReveal';
import { useIsPhoneRecap } from '@/components/education/results/useIsPhoneRecap';
import { buildTvRecap } from '@/components/education/results/tvRecapModel';
import { trackReteachStarted, trackResultsAction } from '@/components/education/results/trackResultsAction';
import { isRehearsalRound } from '@/components/education/results/isPracticeRound';
import { noteTeacherClassDay } from '@/lib/feedback/feedbackThrottle';
import { useOverlayQuietZoneClaim } from '@/lib/overlayQuietZone';
import { isRevealed } from '@/lib/education/roundEndStage';
import { classSwept } from '@/lib/education/roundEndSweep';
import { useSearchParams } from 'next/navigation';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { getSharedSocketIfExists } from '@/utils/SocketContext';
import { PRESS, PRIMARY_BUTTON, SECONDARY_BUTTON, type Translate } from './eduLiveStyles';
import { ReteachStatusNote } from './ReteachStatusNote';
import { reteachVerdict, studentsUnderHalf } from './eduReteachModel';
import { useReteachRound } from './useReteachRound';
import { NeoButton } from '@/components/ui/button';
import { KeepOpenHomework } from './KeepOpenHomework';
import { LessonPlanPrompt } from '@/components/education/LessonPlanPrompt';
import { CertificatesLink } from '@/components/teacher/certificates/CertificatesLink';

/** Play again, Next mode and End game: room controls, drawn as a quiet row so they never compete with the one primary. */
const TERTIARY = cn(
  PRESS,
  'inline-flex min-h-11 min-w-0 grow basis-32 items-center justify-center gap-1.5 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface px-3 text-center font-neo-display text-base font-bold normal-case text-edu-ink shadow-edu-lip-sm transition-[transform,box-shadow] duration-150 active:translate-y-[3px] active:shadow-none motion-reduce:transition-none @5xl/results:min-h-12 @5xl/results:text-lg @[96rem]/results:min-h-14 @[96rem]/results:text-2xl'
);

type FallbackTranslate = (key: string, fallback: string, params?: Record<string, string | number>) => string;

interface ActionsProps extends Pick<ClassroomTvResultsScreenProps, 'onRematch' | 'onClose' | 'onExitRoom'> {
  t: Translate;
  /** Present when the class left words to practice and a round can start: then practice is the primary, in the words panel. */
  practiceLeads: boolean;
  /** Share with parents (Pro), absent on a bots-only practice round. Lives under More. */
  secondary: ReactNode;
  /** The PDF export, also under More. */
  exportSlot?: ReactNode;
  /** A free teacher's Teacher Pro report preview: for the teacher, not the class watching the wall, so under More. */
  proSlot?: ReactNode;
  /** Share class win: a name-free class card, under More. */
  bragSlot?: ReactNode;
  /** Printable certificates, opened in the teacher's own tab, under More. */
  certificatesSlot?: ReactNode;
}

/**
 * One primary on the wall (Practice these words, else Play again). When practice leads, Play again sits right
 * under it as the one quiet rematch. Next game and End game stay visible as a quiet pair; class-win share, parent share and export wait under More.
 */
function Actions({ t, onRematch, onClose, onExitRoom, practiceLeads, secondary, exportSlot, proSlot, bragSlot, certificatesSlot }: ActionsProps) {
  const playAgain = onRematch
    ? () => {
        trackResultsAction('rematch', 'projector');
        onRematch();
      }
    : undefined;
  const quietPlayAgain = practiceLeads && !!playAgain;
  const hasMore = !!bragSlot || !!certificatesSlot || !!secondary || !!exportSlot || !!proSlot;

  return (
    <div data-testid="edu-results-actions" className="flex shrink-0 flex-col gap-2 @5xl/results:gap-3">
      {!practiceLeads && playAgain && (
        <NeoButton variant="livePrimary" data-testid="edu-results-play-again" data-results-primary="" onClick={playAgain} className={PRIMARY_SIZE}>
          <RotateCcw className="size-[0.9em]" aria-hidden="true" />
          {t('eduLiveRoom.hostResults.playAgain')}
        </NeoButton>
      )}
      {quietPlayAgain && (
        <button type="button" data-testid="edu-results-play-again" onClick={playAgain} className={cn(TERTIARY, 'basis-auto grow-0')}>
          <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
          {t('eduLiveRoom.hostResults.playAgain')}
        </button>
      )}
      {(onClose || onExitRoom) && (
        <div data-testid="edu-results-room-controls" className="flex flex-wrap gap-2 @5xl/results:gap-3">
          {onClose && (
            <button type="button" data-testid="edu-results-next-mode" onClick={onClose} className={TERTIARY}>
              <Shuffle className="size-4 shrink-0" aria-hidden="true" />
              {t('eduLiveRoom.hostResults.nextMode')}
            </button>
          )}
          {onExitRoom && (
            <button type="button" data-testid="edu-results-end" onClick={onExitRoom} className={TERTIARY}>
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              {t('eduLiveRoom.hostResults.endGame')}
            </button>
          )}
        </div>
      )}
      {hasMore && (
        <ResultsMoreTools label={t('eduLiveRoom.hostResults.more')}>
          <div data-testid="edu-results-tertiary" className="flex flex-col gap-2 @5xl/results:gap-3">
            {bragSlot}
            {certificatesSlot}
            {secondary}
            {exportSlot}
            {proSlot}
          </div>
        </ResultsMoreTools>
      )}
    </div>
  );
}


function ShareClassWinButton({ share, label, copied }: { share: ClassWinShare; label: string; copied: string }) {
  const onShare = async () => {
    const result = await shareWithFallback({ title: share.title, text: `${share.text} `, url: share.url });
    if (result === 'copied') toast.success(copied);
    posthog.capture('brag_share_tapped', { surface: 'edu_class_win', kind: 'class', result });
  };
  return (
    <button type="button" data-testid="edu-results-share-class-win" onClick={onShare} className={cn(TERTIARY, 'basis-auto border-neo-lime text-edu-lime-ink')}>
      <PartyPopper className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </button>
  );
}

const PRIMARY_SIZE = cn(
  PRESS,
  'min-h-14 w-full px-4 py-2.5 normal-case tracking-normal text-xl @lg/results:px-6 @lg/results:text-2xl @5xl/results:text-3xl @[96rem]/results:min-h-20 @[96rem]/results:text-4xl'
);
const PRIMARY_CLASS = cn(PRIMARY_BUTTON, PRIMARY_SIZE);

/** Each student's found % this round (no names, host excluded), lowest first: the Pro preview's bars. */
function reportBars(summary: ClassroomTvResultsScreenProps['summary']): number[] {
  const host = (summary.teacherName ?? '').trim().toLowerCase();
  return Object.entries(summary.masteryByPlayer ?? {})
    .filter(([name, m]) => name.trim().toLowerCase() !== host && m && m.total > 0)
    .map(([, m]) => Math.round((m.found / m.total) * 100))
    .sort((a, b) => a - b);
}

export function EduHostResults({ summary, players, t, onRematch, onClose, onExitRoom, gameCode: roomCode, socket }: ClassroomTvResultsScreenProps) {
  const lang = useLanguage();
  const language = lang.language;
  useOverlayQuietZoneClaim(true, 'classroom-host-results');
  const phone = useIsPhoneRecap();
  const { podium, outcome, landed, stats, avatars } = buildTvRecap(summary, players, t);
  const bossStatus = useClassroomBossStore((s) => s.view?.status);
  const bossOver = bossStatus === 'defeated' || bossStatus === 'escaped';
  // A boss round's points can all be zero while the class dealt real damage: then the boss card is the story.
  const showPodium = podium.length > 0 && !(bossOver && !outcome.celebrate);
  const hasStage = showPodium || (outcome.kind === 'empty' && !bossOver);
  const stage = useRoundEndReveal(outcome.celebrate);
  const winnerBeat = outcome.celebrate && isRevealed(1, stage);
  const neverPlaced = new Set((summary.neverPlacedWords ?? []).map((w) => w.toLowerCase()));
  const swept = classSwept({
    totalWords: summary.totalWords,
    classFoundCount: summary.classFoundCount,
    neverPlacedCount: summary.neverPlacedWords ? neverPlaced.size : undefined,
  });
  const searchParams = useSearchParams();
  const roomParam = searchParams?.get('room') ?? null;
  const gameCode = roomCode || roomParam;
  const { hasPro, loading: proLoading } = useTeacherPro();
  const missed = reteachPanelWords(summary);
  const reteach = useReteachRound({ gameCode, socket: socket ?? getSharedSocketIfExists(), onApplied: () => onRematch?.() });
  const practiceLeads = !!onRematch && missed.length > 0;
  const pending = reteach.status === 'pending';
  // The surface's own `t` may be a (key, params) wrapper that drops a third argument; the context's `t` takes a fallback and params.
  const tf: FallbackTranslate = (key, fallback, params) =>
    typeof lang.t === 'function' ? (lang.t as unknown as FallbackTranslate)(key, fallback, params) : t(key, params);
  const startPractice = () => {
    trackReteachStarted({ surface: 'projector', words: missed.length, plan: hasPro ? 'pro' : 'free' });
    reteach.replay(missed.map((w) => w.word));
  };
  const students = stats?.students ?? 0;
  const practice = isRehearsalRound(players, searchParams?.get('practice') === '1' || undefined);
  // A real class round on this device: counts toward asking the teacher, later and on Home, how class went.
  useEffect(() => {
    if (!practice && students > 0) noteTeacherClassDay();
  }, [practice, students]);
  const shortWall = bossOver;
  const classWin = practice ? null : buildClassWinShare({ summary, players, gameCode, locale: language, t: (key, params) => tf(key, CLASS_WIN_FALLBACK[key] ?? key, params) });
  // Free teacher upsell card on completed real rounds: Teacher Pro unlocks advanced
  // reports, who-struggled depth, and more classes/students, deep-linking to Polar checkout.
  const proCard = !proLoading && !hasPro && !practice && summary.totalWords > 0;
  const round = { gameMode: summary.gameMode ?? 'classic', coverage: summary.coverage, masteryByPlayer: summary.masteryByPlayer, hostName: summary.teacherName };
  // On the wall the class numbers stand under the winner, so the side column holds coverage, actions and the Pro card.
  const pulseBesideStage = showPodium && !phone && !bossOver;
  const podiumWidth = bossOver
    ? pulseBesideStage
      ? '@5xl/results:w-[min(100%,calc((100cqh-32rem)*1.768))] @[96rem]/results:w-[min(100%,calc((100cqh-36rem)*1.768))]'
      : '@5xl/results:w-[min(100%,calc((100cqh-27rem)*1.768))]'
    : pulseBesideStage
      ? '@5xl/results:w-[min(100%,calc((100cqh-21rem)*1.768))] @[96rem]/results:w-[min(100%,calc((100cqh-25rem)*1.768))]'
      : '@5xl/results:w-[min(100%,calc((100cqh-16rem)*1.768))]';
  // Only a round where lesson words landed can name its hardest ones honestly.
  const hardest = landed ? roundHardestWords(summary) : [];
  const insight = hardest.length > 0 ? (
    <div data-testid="edu-results-hardest" className="flex flex-col gap-2">
      <HardestWordsInsight words={hardest} t={t} />
    </div>
  ) : null;
  // The missed words grow to the podium's height on a wide wall, so the side column never ends in a blank half.
  const fillSide = hasStage && !phone && !bossOver && practiceLeads;
  const pulse = stats ? (
    <div className={cn(shortWall && '[@container_results_(height<56.25rem)]:hidden')}>
      <ClassPulse stats={stats} active={winnerBeat} size={phone ? 'card' : 'projector'} t={t} />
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
        title={
          !hasStage
            ? null
            : outcome.celebrate
              ? t('education.results.podium.title')
              : t(outcome.kind === 'empty' ? 'eduLive.results.emptyTitle' : 'eduLive.results.lineupTitle')
        }
        lessonNames={summary.lessonNames ?? []}
      />

      <div data-testid="edu-host-results-scroll" className="-mx-3 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 [scrollbar-width:thin] @5xl/results:mx-0 @5xl/results:px-0">
        <div className="grid grid-cols-1 gap-2 @5xl/results:min-h-0 @5xl/results:flex-1 @5xl/results:grid-cols-5 @5xl/results:gap-5 @[96rem]/results:grid-cols-3">
          {hasStage && (
            <div className="relative flex flex-col gap-2 @5xl/results:col-span-3 @5xl/results:min-h-0 @5xl/results:gap-4 @[96rem]/results:col-span-2">
              {/* The winner bar stands down to "top hitter" when the boss got away; so does the party. */}
              <CelebrationLoop active={winnerBeat && showPodium && bossStatus !== 'escaped'} className="z-10" />
              {outcome.kind === 'empty' && !bossOver && <EmptyRoundCard t={t} />}
              {showPodium && (
                <PodiumStage
                  entries={podium}
                  muted={!outcome.celebrate}
                  stage={stage}
                  t={t}
                  className={cn(phone && 'w-[min(100%,14rem)] @xl/results:w-[min(100%,24rem)]', podiumWidth)}
                >
                  {landed && <ClassChest found={summary.classFoundCount} total={summary.totalWords} open={isRevealed(1, stage)} tone="calm" t={t} />}
                  {!outcome.celebrate && <ZeroRoundNote t={t} practice={practice} />}
                </PodiumStage>
              )}
              {showPodium && podium[0] && (
                <WinnerSpotlight
                  winner={{ username: podium[0].username, score: podium[0].score }}
                  outcome={outcome.kind}
                  leaders={outcome.leaders}
                  avatars={avatars}
                  active={isRevealed(1, stage)}
                  cue={!swept}
                  size={phone ? 'card' : 'projector'}
                  tone="calm"
                  practice={practice}
                  t={t}
                  className={cn('z-20 shrink-0', phone && bossOver && 'hidden')}
                />
              )}
              {pulseBesideStage && pulse}
            </div>
          )}

          <div className={cn('flex flex-col gap-2 @5xl/results:min-h-0 @5xl/results:gap-3 @[96rem]/results:gap-4 [&>*]:shrink-0', hasStage ? '@5xl/results:col-span-2 @[96rem]/results:col-span-1' : '@5xl/results:col-span-5 @5xl/results:mx-auto @5xl/results:w-full @5xl/results:max-w-4xl @[96rem]/results:col-span-3')}>
            {/* After a rehearsal the next step is the real class, so planning it leads the column, above the replay buttons. */}
            {summary.classroomId && practice ? <LessonPlanPrompt classroomId={summary.classroomId} className="@max-[64rem]/results:order-first" /> : null}
            {!pulseBesideStage && pulse}
            <ClassStreakCue classroomId={practice ? undefined : summary.classroomId} revealed={isRevealed(1, stage)} t={tf} />
            {summary.totalWords > 0 && missed.length === 0 && (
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
            {/* The free insight leads: the words the class missed, with the one primary that practices exactly them. */}
            <div className={cn('flex flex-col gap-2 @max-[64rem]/results:order-first @5xl/results:gap-3 [&>*]:shrink-0', fillSide && '@5xl/results:flex-1')}>
              {missed.length === 0 && insight}
              <MissedWordsList
                words={missed}
                maxChips={bossOver ? 6 : fillSide ? 14 : 8}
                fill={fillSide}
                title={practice ? t('eduLive.results.practice.missedTitle') : tf('eduLiveRoom.hostResults.missedTitle', 'Words your class missed')}
                t={t}
              >
                {practiceLeads && (
                  <button
                    type="button"
                    data-testid="edu-replay-missed"
                    data-results-primary=""
                    disabled={pending}
                    aria-busy={pending}
                    onClick={startPractice}
                    className={PRIMARY_CLASS}
                  >
                    {pending ? <Loader2 className="size-[0.9em] animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Target className="size-[0.9em]" aria-hidden="true" />}
                    {tf('eduLiveRoom.hostResults.practiceWords', 'Practice these words ({count})', { count: missed.length })}
                  </button>
                )}
                {practiceLeads && <ReteachStatusNote status={reteach.status} onRestoreFull={reteach.restoreFull} t={t} />}
              </MissedWordsList>
              <Actions
                t={t}
                onRematch={onRematch}
                onClose={onClose}
                onExitRoom={onExitRoom}
                practiceLeads={practiceLeads}
                certificatesSlot={
                  summary.classroomId && gameCode && students > 0 && !practice ? (
                    <CertificatesLink language={language} classroomId={summary.classroomId} gameCode={gameCode} label={tf('teacher.certificates.open', 'Print certificates')} className={cn(TERTIARY, 'basis-auto')} />
                  ) : null
                }
                bragSlot={
                  classWin ? (
                    <ShareClassWinButton
                      share={classWin}
                      label={tf('brag2.classWin.button', 'Share class win')}
                      copied={tf('brag2.classWin.copied', 'Link copied')}
                    />
                  ) : null
                }
                proSlot={proCard ? <ClassReportButton language={language} underHalf={studentsUnderHalf(summary)} bars={reportBars(summary)} round={round} proLabel={tf('eduLiveRoom.hostResults.proPill', 'Pro')} suppressOffer /> : null}
                exportSlot={
                  // Export class report (PDF): the real export for Pro. The locked free-teacher
                  // variant is a checkout CTA — a mid-class ask, so it stays off this wall.
                  !proLoading && hasPro && summary.totalWords > 0 && students > 0 && !practice ? (
                    <ReportPdfExportButton
                      language={language}
                      summary={summary}
                      players={players}
                      proLabel={tf('eduLiveRoom.hostResults.proPill', 'Pro')}
                      hideOffer={proCard}
                    />
                  ) : null
                }
                secondary={
                  // Share with parents links a free teacher to the upgrade page: mid-class ask, off.
                  students > 0 && !practice && hasPro ? (
                    <ParentShareLink
                      language={language}
                      hasPro={hasPro}
                      label={tf('eduLiveRoom.hostResults.shareParents', 'Share with parents')}
                      proLabel={tf('eduLiveRoom.hostResults.proPill', 'Pro')}
                    />
                  ) : null
                }
              />
              {summary.classroomId && summary.lessonIds?.[0] && students > 0 && !practice ? (
                <KeepOpenHomework classroomId={summary.classroomId} lessonId={summary.lessonIds[0]} />
              ) : null}
              <BossTryResultCard />
              {proCard && (
                <PostGameTeacherProOffer
                  language={language}
                  classroomId={summary.classroomId}
                  missedWords={missed.filter((w) => !w.notOnBoard).map((w) => w.word)}
                />
              )}
              {/* Inside the free window the offer above stays hidden; this one line asks once the class has played. */}
              {proCard && <PostGameKeepProStrip students={students} practice={practice} />}
            </div>
            {!proLoading && hasPro && summary.totalWords > 0 && (
              <div className={cn((shortWall || phone) && '[@container_results_(height<56.25rem)]:hidden')}>
                <StrugglePreview masteryByPlayer={summary.masteryByPlayer ?? {}} teacherName={summary.teacherName ?? ''} language={language} t={t} round={round} />
              </div>
            )}
            {!proLoading && hasPro && showTeacherInvite(outcome.celebrate, students) && (
              <div className="[@container_results_(height<56.25rem)]:hidden">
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
