import type { ResolvedClassroomPressure } from '@/shared/types/classroom';
import type { FocusQuestion, VocabFocus, PracticeFocusSetting } from '@/lib/education/vocabQuizQuestions';
import type { VocabQuizPhase, TreasureChestState } from '@/shared/types/vocabQuiz';

// ---------------------------------------------------------------------------
// Session shape
// ---------------------------------------------------------------------------

export interface QuizPlayer {
  username: string;
  /** Supabase auth id. Null for a guest — they play, but have no lesson progress. */
  userId: string | null;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  /** Lesson words this player got right, in order. Drives the teacher report. */
  correctWords: string[];
  /** Per-question detail, in order asked. Drives the teacher's report. */
  answers: Array<{ word: string; choiceIndex: number; correct: boolean; ms: number }>;
}

export interface QuizAnswer {
  choiceIndex: number;
  correct: boolean;
  points: number;
  speedBonus: number;
  streakBonus: number;
  elapsedMs: number;
}

export interface VocabQuizSession {
  gameCode: string;
  classroomId: string;
  questions: FocusQuestion[];
  focus: PracticeFocusSetting;
  focusUsed: PracticeFocusSetting | null;
  fallbackFrom: VocabFocus | null;
  limitMs: number;
  index: number;
  phase: VocabQuizPhase;
  /** Wall clock when the current question's timer began (or was last resumed). */
  questionStartedAt: number;
  paused: boolean;
  /** ms already elapsed on the current question when it was paused. */
  pausedElapsedMs: number;
  /** When the current reveal beat ends (absolute wall clock). */
  revealEndsAt: number;
  /** ms still owed on the reveal beat when it was paused. */
  pausedRevealMs: number;
  players: Map<string, QuizPlayer>;
  /** Answers for the CURRENT question only, keyed by username. */
  answers: Map<string, QuizAnswer>;
  startedAt: number;
  /** Whether treasure chests are enabled for this quiz. */
  treasureChestsEnabled: boolean;
  /** Pro pressure dial: OFF = accuracy-only scoring for the whole round. */
  speedScoring: boolean;
  /** The teacher's dials, echoed into every start payload so the quiz surface honors them. */
  pressure?: ResolvedClassroomPressure;
  /** Hard stop for the reveal's chest hold (absolute wall clock). */
  chestHoldEndsAt: number;
  /** Treasure chest results, keyed by `${questionIndex}:${username}`. */
  chestResults: Map<string, TreasureChestState>;
  /** The shell `startGame` id this round went out with; its results carry it back. */
  shellSessionId?: number | string;
}
