'use client';

import { useCallback, useState } from 'react';
import { EDU_MAX_ROUND_SEC } from '@/shared/constants/lessonScoring';
import { VOCAB_QUIZ_DEFAULT_QUESTION_COUNT, VOCAB_QUIZ_DEFAULT_SECONDS, capQuizToRound, type PracticeFocusSetting } from '@/shared/types/vocabQuiz';
import { getPresetValues, type ClassroomPresetId } from '@/lib/education/classroomPresets';
import type { PlayStyle } from '@/shared/utils/teamBattle';
import type { ClassroomAccessibility, ClassroomPressure } from '@/shared/types/classroom';
import { DEFAULT_CLASSROOM_PRESSURE } from '@/shared/utils/classroomPressure';
import { ZERO_ECONOMY_SNAPSHOT } from '@/shared/constants/classroomEconomy';
import type { VocabularyLesson } from '@/lib/supabase/education';
import { useRotatingBoss } from '../boss/useRotatingBoss';
import type { ClassroomBossId } from '@/shared/types/classroomBoss';
import type { ClassroomEconomyConfig } from './LobbyEconomyToggles';
import { readRememberedRoundDefaults } from './rememberedRoundDefaults';
import { defaultLessonIdsFor } from './useTeacherLobbyData';
import { matchingPreset } from './lobbySetupModel';

type BoardSize = 'small' | 'medium' | 'large';

interface Args {
  initialMinutes?: number;
  initialQuestions?: number;
  initialSeconds?: number;
  lessons: VocabularyLesson[];
  selectedClassroomId: string;
  setSelectedLessonIds: (ids: string[] | ((prev: string[]) => string[])) => void;
}

/** Every round setting behind "Game options", each with a default so none is a question before GO LIVE. */
export function useLobbyRoundOptions({ initialMinutes, initialQuestions, initialSeconds, lessons, selectedClassroomId, setSelectedLessonIds }: Args) {
  const [remembered] = useState(readRememberedRoundDefaults);
  const [bossId, setRotatingBossId] = useRotatingBoss();
  const [bossTry, setBossTry] = useState(false);
  const setBossId = useCallback((id: ClassroomBossId) => {
    setBossTry(false);
    setRotatingBossId(id);
  }, [setRotatingBossId]);
  const tryBoss = useCallback((id: ClassroomBossId) => {
    setBossTry(true);
    setRotatingBossId(id);
  }, [setRotatingBossId]);
  const [vocabQuizFocus, setVocabQuizFocus] = useState<PracticeFocusSetting>('any');
  const [initialQuiz] = useState(() => capQuizToRound(initialQuestions ?? VOCAB_QUIZ_DEFAULT_QUESTION_COUNT, initialSeconds ?? VOCAB_QUIZ_DEFAULT_SECONDS));
  const [vocabQuizQuestionCount, setVocabQuizQuestionCount] = useState(initialQuiz.questionCount);
  const [vocabQuizSeconds, setVocabQuizSeconds] = useState(initialQuiz.secondsPerQuestion);
  const [treasureChestsEnabled, setTreasureChestsEnabled] = useState(true);
  const [targetWord, setTargetWord] = useState('');
  const [minWordLength, setMinWordLength] = useState(3);
  const [timerMinutes, setTimerMinutes] = useState(Math.min(initialMinutes ?? remembered?.timerMinutes ?? 2, EDU_MAX_ROUND_SEC / 60));
  const [allowLateJoin, setAllowLateJoin] = useState(remembered?.allowLateJoin ?? true);
  const [economy, setEconomy] = useState<ClassroomEconomyConfig>(ZERO_ECONOMY_SNAPSHOT.config);
  const [rivalry, setRivalry] = useState(true);
  const [boardSize, setBoardSize] = useState<BoardSize>(remembered?.boardSize ?? 'medium');
  const [playStyle, setPlayStyleState] = useState<PlayStyle>('ffa');
  const [teamCount, setTeamCountState] = useState(2);
  const [accessibility, setAccessibilityState] = useState<ClassroomAccessibility>({});
  // Loud defaults; the launch carries them only for a Pro teacher.
  const [pressure, setPressure] = useState<ClassroomPressure>(DEFAULT_CLASSROOM_PRESSURE);

  const applyPreset = useCallback(
    (id: ClassroomPresetId) => {
      const preset = getPresetValues(id);
      setTimerMinutes(preset.timerMinutes);
      setBoardSize(preset.boardSize);
      setMinWordLength(preset.minWordLength);
      setPlayStyleState(preset.playStyle);
      setTeamCountState(preset.teamCount);
      setAccessibilityState(preset.accessibility);
      if (id === 'friday-battle') {
        setSelectedLessonIds((prev) => (prev.length > 0 ? prev : defaultLessonIdsFor(lessons, selectedClassroomId)));
      }
    },
    [lessons, selectedClassroomId, setSelectedLessonIds]
  );

  const activePreset = matchingPreset({ timerMinutes, boardSize, minWordLength, playStyle, teamCount, accessibility });

  return {
    bossId, setBossId, bossTry, tryBoss,
    vocabQuizFocus, setVocabQuizFocus,
    vocabQuizQuestionCount, setVocabQuizQuestionCount,
    vocabQuizSeconds, setVocabQuizSeconds,
    treasureChestsEnabled, setTreasureChestsEnabled,
    targetWord, setTargetWord,
    minWordLength, setMinWordLength,
    timerMinutes, setTimerMinutes,
    allowLateJoin, setAllowLateJoin,
    economy, setEconomy,
    rivalry, setRivalry,
    boardSize, setBoardSize,
    playStyle, setPlayStyle: setPlayStyleState,
    teamCount, setTeamCount: setTeamCountState,
    accessibility, setAccessibility: setAccessibilityState,
    pressure, setPressure,
    activePreset, applyPreset,
  };
}

export type LobbyRoundOptions = ReturnType<typeof useLobbyRoundOptions>;
