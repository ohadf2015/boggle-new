/**
 * ClassroomGameLobby: class (only when there is more than one) → word list → mode → GO LIVE.
 * Round settings sit behind one "Game options" door. A quick launch opens the same lobby
 * already decided, with one GO LIVE and everything else behind "More options".
 */

'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { PageLoader } from '@/components/ui/PageLoader';
import { StarterPacksSection } from '@/components/teacher/StarterPacksSection';
import { socketTeacherName } from '@/lib/education/classroomGameHandoff';
import { classroomLivePath } from '@/lib/education/classroomLivePath';
import { peekRehearseIntent, rehearseLaunchPending } from '@/lib/education/rehearsal';
import type { VocabularyWord } from '@/lib/supabase/education/types';
import { cefrLessonPack, type CefrLevel } from '@/lib/education/eslCefrDemo';
import { VOCAB_QUIZ_MODE, type ClassroomGameMode } from '@/shared/types/vocabQuiz';
import { getPresetValues, applyVocabularyCap, type ClassroomPresetId } from '@/lib/education/classroomPresets';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { launchPressure } from './lobby/pressureAccess';
import { useRecentGameSettings } from '@/hooks/useRecentGameSettings';
import { configuredRoundMinutes, recommendedModeBadge } from '@/lib/education/gameModes';
import { launchOf, type ClassroomCatalogueId } from '@/lib/education/classroomCatalogueId';
import { availableFocuses } from '@/lib/education/vocabFocus';
import { playableLessonWords } from '@/lib/education/lessonPickerModel';
import { ClassroomLobbyShell } from './lobby/ClassroomLobbyShell';
import { ClassroomModeCatalogue } from './ClassroomModeCatalogue';
import { LobbyModeGrid } from './lobby/LobbyModeGrid';
import { useModeSuggestion } from './lobby/ModeSuggestion';
import { wordcraftBlockReason, WORDCRAFT_BLOCK_GO_LIVE_KEY, WORDCRAFT_BLOCK_TILE_KEY } from './lobby/wordcraftPlayable';
import { LobbyNoClassrooms, LobbyNoLessons } from './lobby/LobbyEmptyStates';
import { LobbyClassPicker } from './lobby/LobbyClassPicker';
import { LobbyLessonStep } from './lobby/LobbyLessonStep';
import { useLobbyWarmup, LobbyWarmupButton, LobbyWarmupStatus } from './lobby/LobbyWarmup';
import { LobbyFlowStrip } from './lobby/LobbyFlowStrip';
import { catalogueEntry } from './ClassroomModeCatalogueData';
import { LobbyGameOptions } from './lobby/LobbyGameOptions';
import { LobbyHostSetup } from './lobby/LobbyHostSetup';
import { useLobbyBoardFit } from './lobby/useLobbyBoardFit';
import { LobbyQuickSummary } from './lobby/LobbyQuickSummary';
import { useLobbyRoundOptions } from './lobby/useLobbyRoundOptions';
import { useTeacherLobbyData } from './lobby/useTeacherLobbyData';
import { useClassroomLaunchSocket } from './lobby/useClassroomLaunchSocket';
import { useLiveGameCapSlots } from './lobby/LiveGameCap';
import { buildClassroomLaunchPayload } from './lobby/classroomLaunchPayload';
import { useRepeatLastSetup } from './lobby/useRepeatLastSetup';
import { useSessionRun } from './lobby/useSessionRun';
import { libraryHref } from './lobby/inviteLinks';
import { pressClasses } from './motion';

type Translate = (key: string, params?: Record<string, string | number>) => string;

export interface ClassroomGameLobbyProps {
  initialLessonId?: string;
  /** Pre-select this class (deep link from Teacher HQ). */
  initialClassroomId?: string;
  /** 'repeatLast' → prefill classroom + lessons + settings from the last game. */
  initialFlow?: string;
  /** `?cefr=` from the ESL demo: pre-select (or create) the matching starter list. */
  cefrLevel?: CefrLevel;
  /** `?mode=`: open with this mode already chosen. */
  initialMode?: ClassroomCatalogueId;
  /** `?minutes=` (onboarding's 2-minute demo). */
  initialMinutes?: number;
  /** Arrived from a one-tap quick launch: show the decided room first. */
  quick?: boolean;
  /** The rehearse tap this visit came from; only its launch is a rehearsal. */
  rehearseEntry?: string;
  /** "Run this" session link: themed pack code, preset and quiz shape (validated by the page). */
  sessionPack?: string;
  initialPreset?: ClassroomPresetId;
  initialQuestions?: number;
  initialSeconds?: number;
  onBack: () => void;
}

export function ClassroomGameLobby({ initialLessonId, initialClassroomId, initialFlow, cefrLevel, initialMode, initialMinutes, quick = false, rehearseEntry, sessionPack, initialPreset, initialQuestions, initialSeconds, onBack }: ClassroomGameLobbyProps) {
  const { t, language } = useLanguage();
  const tt = t as Translate;
  const { user, profile } = useAuth();
  const router = useRouter();
  const [showQuick, setShowQuick] = useState(quick);

  const {
    lessons, classrooms, isLoading, isCreatingFromPack,
    selectedLessonIds, setSelectedLessonIds, selectedClassroomId, setSelectedClassroomId, createLessonFromPack,
  } = useTeacherLobbyData(user?.id, t, initialLessonId, initialClassroomId);

  const cefrApplied = useRef(false);
  useEffect(() => {
    if (!cefrLevel || cefrApplied.current || isLoading) return;
    cefrApplied.current = true;
    const pack = cefrLessonPack(cefrLevel);
    const existing = lessons.find((l) => l.name === pack.name);
    if (existing) setSelectedLessonIds([existing.id]);
    else void createLessonFromPack(pack);
  }, [cefrLevel, isLoading, lessons, createLessonFromPack, setSelectedLessonIds]);

  const { gameCode, isStarting, startError, setStartError, launch, roomCreatedGameCode, pressurePending, capHit } = useClassroomLaunchSocket(tt);
  const capSlots = useLiveGameCapSlots(capHit);

  // Held while a pressure write awaits its ack, so a refusal is still shown.
  useEffect(() => {
    if (roomCreatedGameCode && !pressurePending) router.replace(classroomLivePath(language, roomCreatedGameCode, { host: true, practice: peekRehearseIntent()?.withSeat === true }));
  }, [roomCreatedGameCode, pressurePending, router, language]);

  const handleCreateClassroom = useCallback(() => {
    router.push(`/${language}/teacher/classroom/new`);
  }, [router, language]);

  // `null` = untouched; the default is derived at render from the attached list (one source, pitfall class 1).
  const [pickedGameMode, setPickedGameMode] = useState<ClassroomCatalogueId | null>(initialMode ?? null);
  const opts = useLobbyRoundOptions({ initialMinutes, initialQuestions, initialSeconds, lessons, selectedClassroomId, setSelectedLessonIds });
  const { runSession, pending: sessionPending } = useSessionRun({
    isLoading, lessons, setSelectedLessonIds, createLessonFromPack, opts, setPickedGameMode, sessionPack, initialPreset, initialMinutes,
  });
  const { hasPro: hasTeacherPro, loading: proLoading, accessTrialExpires } = useTeacherPro();
  const warmup = useLobbyWarmup({ classroomId: selectedClassroomId, lessonId: selectedLessonIds[0] ?? null, teacherId: user?.id ?? null, source: 'lobby' });
  const { saveConfig } = useRecentGameSettings();

  const { pending: repeatPending } = useRepeatLastSetup({
    flow: initialFlow,
    isLoading,
    classrooms,
    lessons,
    setSelectedClassroomId,
    setSelectedLessonIds,
    setTimerMinutes: opts.setTimerMinutes,
    setBoardSize: opts.setBoardSize,
  });

  useEffect(() => {
    if (!user) router.push(`/${language}/education`);
  }, [user, language, router]);

  const classroom = classrooms.find((c) => c.id === selectedClassroomId);
  const selectedLessons = useMemo(() => lessons.filter((l) => selectedLessonIds.includes(l.id)), [lessons, selectedLessonIds]);
  // Every assigned word, deduped; `canIntegrate` answers "fits a grid?", not "is it in the lesson?".
  const allPlayableWords = useMemo(() => playableLessonWords(selectedLessons), [selectedLessons]);
  const lessonWords = useMemo(
    () => selectedLessons.flatMap((lesson) => lesson.words ?? []).filter((w) => w?.canIntegrate !== false),
    [selectedLessons]
  );
  const lessonLanguage = selectedLessons[0]?.language;

  // The same focus scan the server's question builder runs, so "can this list be quizzed" has one answer.
  const quizPlayable = useMemo(
    () => availableFocuses(lessonWords as VocabularyWord[], { language: lessonLanguage }).length > 0,
    [lessonWords, lessonLanguage]
  );
  const pickedId: ClassroomCatalogueId =
    pickedGameMode ?? (selectedLessonIds.length > 0 && quizPlayable ? VOCAB_QUIZ_MODE : 'classic');
  const { gameMode, vocabQuizVariant, classroomBossId } = launchOf(pickedId, opts.bossId);
  const recommended = useMemo(() => recommendedModeBadge(lessonWords), [lessonWords]);
  const quizShape = { timerMinutes: opts.timerMinutes, vocabQuizQuestionCount: opts.vocabQuizQuestionCount, vocabQuizSeconds: opts.vocabQuizSeconds };
  const roundMinutes = configuredRoundMinutes(gameMode, quizShape);
  const minutesFor = (id: ClassroomCatalogueId) => configuredRoundMinutes(launchOf(id).gameMode, quizShape);

  const cannotStart = selectedLessonIds.length === 0 || !selectedClassroomId || allPlayableWords.length === 0;
  const wordcraftBlock = wordcraftBlockReason(allPlayableWords, { lessonLanguage, classroomLanguage: classroom?.language, preset: opts.activePreset });
  const wordcraftOk = wordcraftBlock === null;
  // Only once a list is attached: with no words every card is waiting on the same list, not on Wordcraft.
  const blockedTiles = useMemo(
    () => (wordcraftBlock && allPlayableWords.length > 0 ? { wordcraft: WORDCRAFT_BLOCK_TILE_KEY[wordcraftBlock] } : {}),
    [wordcraftBlock, allPlayableWords.length]
  );
  const isBlocked = useCallback(
    (id: ClassroomCatalogueId) => (id === VOCAB_QUIZ_MODE && !quizPlayable) || (id === 'wordcraft' && !wordcraftOk),
    [quizPlayable, wordcraftOk]
  );
  const settled = !isLoading && !repeatPending && !sessionPending && !(showQuick && !cannotStart);
  const [gamesOpen, setGamesOpen] = useState(false);
  // Decided only once the grid is open, so a suggestion counts as shown only when the teacher can see it.
  const suggestion = useModeSuggestion({ selected: pickedId, isBlocked, ready: settled && gamesOpen });
  const pickMode = useCallback(
    (id: ClassroomCatalogueId) => {
      suggestion.onPicked(id);
      setPickedGameMode(id);
    },
    [suggestion]
  );

  const fitNote = useLobbyBoardFit({
    gameMode,
    words: allPlayableWords,
    lessonLanguage,
    classroomLanguage: classroom?.language,
    boardSize: opts.boardSize,
    setBoardSize: opts.setBoardSize,
    onQuiz: quizPlayable ? () => pickMode(VOCAB_QUIZ_MODE) : null,
    t: tt,
  });

  const startGame = useCallback(
    (mode: ClassroomGameMode, variant?: typeof vocabQuizVariant, boss?: Parameters<typeof launchOf>[1]) => {
      setStartError(null);
      if ((mode === VOCAB_QUIZ_MODE && !quizPlayable) || (mode === 'wordcraft' && !wordcraftOk)) return;
      if (!user || !classroom || selectedLessonIds.length === 0) {
        toast.error(t('education.classroomGame.missingRequirements'));
        setStartError('education.classroomGame.missingRequirements');
        return;
      }
      const presetCap = opts.activePreset ? getPresetValues(opts.activePreset).vocabularyCap : 0;
      const bossTry = opts.bossTry && !!boss && boss === opts.bossId;
      const playableWords = applyVocabularyCap(allPlayableWords, presetCap);
      const lessonNames = selectedLessons.map((l) => l.name);
      const { timerMinutes, boardSize, minWordLength, allowLateJoin, playStyle, teamCount, accessibility, targetWord } = opts;

      try {
        sessionStorage.setItem(
          'lessonGameData',
          JSON.stringify({
            lessonId: selectedLessonIds.join(','),
            lessonName: lessonNames.join(', '),
            vocabularyWords: playableWords,
            language: lessonLanguage ?? language,
            gameMode: mode,
            ...(variant ? { vocabQuizVariant: variant } : {}),
            ...(boss ? { classroomBossId: boss } : {}),
            ...(boss && bossTry ? { classroomBossTry: true } : {}),
            classroomName: classroom.name,
            quizPlayable,
            targetWord,
            playStyle,
            teamCount,
            accessibility,
            templateSettings: { timerSeconds: timerMinutes * 60, difficulty: boardSize, minWordLength, allowLateJoin },
          })
        );
      } catch {
        /* storage off: the socket payload still carries the words */
      }

      saveConfig({
        id: `${Date.now()}`,
        classroomId: selectedClassroomId,
        classroomName: classroom.name,
        lessonIds: selectedLessonIds,
        lessonNames,
        settings: { timerMinutes, boardSize, allowLateJoin },
        savedAt: Date.now(),
      });

      launch(
        buildClassroomLaunchPayload({
          gameCode,
          classroomId: selectedClassroomId,
          teacherId: user.id,
          teacherName: socketTeacherName(user, profile?.display_name),
          lessonIds: selectedLessonIds,
          lessonNames,
          vocabularyWords: playableWords,
          language: lessonLanguage,
          mode,
          timerMinutes,
          boardSize,
          allowLateJoin,
          economy: opts.economy,
          rivalry: opts.rivalry,
          bossId: boss,
          bossTry,
          targetWord,
          quiz: { focus: opts.vocabQuizFocus, questionCount: opts.vocabQuizQuestionCount, seconds: opts.vocabQuizSeconds, treasureChestsEnabled: opts.treasureChestsEnabled, variant },
          playStyle,
          teamCount,
          accessibility,
          pressure: launchPressure({ hasPro: hasTeacherPro, loading: proLoading, accessTrialExpires }, opts.pressure, Date.now()),
        }),
        quick ? 'hq_express' : 'create_room',
        rehearseEntry
      );
    },
    [
      user, profile, classroom, selectedClassroomId, selectedLessonIds, selectedLessons, allPlayableWords, gameCode,
      language, t, launch, saveConfig, setStartError, opts, hasTeacherPro, proLoading, accessTrialExpires, quizPlayable, lessonLanguage, wordcraftOk, quick, rehearseEntry,
    ]
  );

  const goLive = () => startGame(gameMode, vocabQuizVariant, classroomBossId);
  const [rehearsePending] = useState(() => rehearseLaunchPending(rehearseEntry));
  const autoLaunched = useRef(false);

  // Why GO LIVE is greyed, said before the tap (pitfall class 4).
  const blockedKey = cannotStart
    ? 'education.modePicker.needsLesson'
    : gameMode === VOCAB_QUIZ_MODE && !quizPlayable
      ? 'eg2Modes.needsMeanings'
      : gameMode === 'wordcraft' && wordcraftBlock
        ? WORDCRAFT_BLOCK_GO_LIVE_KEY[wordcraftBlock]
        : null;

  const autoLaunching = rehearsePending && !startError && !cannotStart && !blockedKey;
  useEffect(() => {
    if (!autoLaunching || autoLaunched.current || isLoading || repeatPending || sessionPending || proLoading) return;
    autoLaunched.current = true;
    goLive();
  });

  // `repeatPending` gates paint: the restored list decides which poster leads (pitfall class 1).
  if (roomCreatedGameCode || isLoading || repeatPending || sessionPending || autoLaunching) {
    return <PageLoader text={t('teacher.classroom.settingUp')} size="lg" nested />;
  }

  if (classrooms.length === 0) {
    return <LobbyNoClassrooms onBack={onBack} onCreateClassroom={handleCreateClassroom} />;
  }

  if (lessons.length === 0) {
    return (
      <LobbyNoLessons
        starterPacks={<StarterPacksSection onSelectPack={createLessonFromPack} language={classroom?.language} classroomId={selectedClassroomId} onRunSession={runSession} showTrialChecklist />}
        isCreating={isCreatingFromPack}
        onCreateLesson={() => router.push(libraryHref(language, selectedClassroomId))}
      />
    );
  }

  const quickView = showQuick && !cannotStart;

  return (
    <ClassroomLobbyShell
      pinned={null}
      mascot={!sessionPack}
      aside={
        <div className="flex min-h-0 flex-1 flex-col [&>*:last-child]:min-h-0 [&>*:last-child]:flex-1">
          {sessionPack ? null : <LobbyWarmupStatus warmup={warmup} className="mb-2 shrink-0 justify-center" />}
          <ClassroomModeCatalogue
            selected={pickedId}
            minutes={roundMinutes}
            playStyle={opts.playStyle}
            busy={isStarting}
            blockedKey={blockedKey}
            onGoLive={goLive}
            goLiveAbove={capSlots.above}
            goLiveReplacement={capSlots.replacement}
          />
        </div>
      }
    >
      {startError && (
        <div role="alert" data-testid="create-room-error" className="mb-4 rounded-neo border-[3px] border-neo-pink bg-edu-surface px-4 py-3 text-center font-bold text-edu-ink">
          <span className="block">{t(startError)}</span>
          <button
            type="button"
            data-testid="create-room-retry"
            disabled={isStarting}
            onClick={goLive}
            className={`mt-2 mb-0.5 inline-flex min-h-11 items-center rounded-neo border-[3px] border-neo-black bg-neo-cream px-4 font-neo-display text-sm font-black text-neo-black disabled:opacity-60 ${pressClasses(2)}`}
          >
            {t('eduShell.host.retry')}
          </button>
        </div>
      )}

      {quickView ? (
        <LobbyQuickSummary
          classroomName={classroom?.name ?? ''}
          lessons={selectedLessons}
          wordCount={allPlayableWords.length}
          boardLanguage={lessonLanguage}
          onMoreOptions={() => {
            setShowQuick(false);
            setGamesOpen(true);
          }}
        />
      ) : (
        <LobbyHostSetup
          flowStrip={sessionPack ? <LobbyFlowStrip warmup={warmup} modeName={t(catalogueEntry(pickedId)?.nameKey ?? '')} /> : null}
          fitNote={fitNote}
          lessonStep={
            <div data-testid="lobby-setup-row">
            <LobbyLessonStep
              lessons={lessons}
              selectedLessonIds={selectedLessonIds}
              onChange={setSelectedLessonIds}
              classLanguage={classroom?.language}
              createHref={libraryHref(language, selectedClassroomId)}
              wordCount={allPlayableWords.length}
              boardLanguage={lessonLanguage}
              activePreset={opts.activePreset}
              classroomName={classroom?.name}
              classPicker={<LobbyClassPicker classrooms={classrooms} selectedId={selectedClassroomId} onSelect={setSelectedClassroomId} label={t('eduShell.host.classLabel')} />}
            />
            </div>
          }
          activePreset={opts.activePreset}
          onApplyPreset={opts.applyPreset}
          options={
            <LobbyGameOptions
              opts={opts}
              roundMinutes={roundMinutes}
              gameMode={gameMode}
              vocabQuizVariant={vocabQuizVariant}
              classroomBossId={classroomBossId}
              classroomName={classroom?.name}
              allPlayableWords={allPlayableWords}
              lessonWords={lessonWords}
              lessonLanguage={lessonLanguage}
              homework={sessionPack ? undefined : <LobbyWarmupButton warmup={warmup} />}
            />
          }
          gamesOpen={gamesOpen}
          onGamesOpenChange={setGamesOpen}
          modeGrid={
            <LobbyModeGrid
              selected={pickedId}
              recommended={recommended}
              suggested={suggestion.suggested}
              selectedMinutes={roundMinutes}
              minutesFor={minutesFor}
              busy={isStarting}
              dense={!!sessionPack}
              blocked={blockedTiles}
              onPick={pickMode}
              t={tt}
            />
          }
        />
      )}
    </ClassroomLobbyShell>
  );
}
