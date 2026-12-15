/**
 * Live Vocab Quiz — the projector.
 *
 * Read from the back of a classroom, and alive the whole time. The four option
 * bars fill in AS students lock in — Blooket and Kahoot only draw a
 * distribution once the question is over, so their middle eight seconds are a
 * static card — then settle onto the answer, and call it out loud when the
 * whole class swept it. Between questions the screen counts 3-2-1 and teases
 * the next word's first letter instead of going dark.
 *
 * The join code never leaves the screen: the single most common reason a
 * student is stuck is that they cannot see it.
 *
 * Dark-only surface, `bg-neo-navy` hardcoded (Class 5).
 */

'use client';

import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { PauseCircle, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VocabQuizMascotFace } from './VocabQuizMascotFace';
import type { ExtendedMascotVariant } from '@/components/ui/mascotUtils';
import type { TranslateFn } from '@/shared/types/vocabQuiz';
import { useVocabQuiz } from './useVocabQuiz';
import { ClassroomBossBar } from '../ClassroomBossBar';
import { ClassroomBossOutcome } from '../ClassroomBossOutcome';
import { useVocabQuizJuice } from './useVocabQuizJuice';
import { VocabQuizFinale } from './VocabQuizFinale';
import { VocabQuizChoiceBars } from './VocabQuizChoiceBars';
import { VocabQuizRankRail, usePreviousRevealStandings } from './VocabQuizRankRail';
import { useClassroomPressure } from '@/hooks/gameState/classroomPressureStore';
import { isLeaderboardHidden } from '@/shared/utils/classroomPressure';
import { VocabQuizNextUp } from './VocabQuizNextUp';
import { TreasureChestTicker } from './TreasureChestTicker';
import type { AvatarsByName } from '@/shared/utils/resolveAvatarConfig';

export interface VocabQuizHostViewProps {
  socket: Socket | null;
  /** Shown large so students can join or rejoin at any moment. */
  joinCode: string;
  playerCount?: number;
  avatars?: AvatarsByName;
  /** Host restart (same room/code/quiz); renders the finale's one loud action. */
  onPlayAgain?: () => void;
  /** Classroom host's confirmed exit, offered on the finale. */
  onBackToClass?: () => void;
  t: TranslateFn;
}

export function VocabQuizHostView({ socket, joinCode, playerCount, avatars, onPlayAgain, onBackToClass, t }: VocabQuizHostViewProps) {
  const quiz = useVocabQuiz(socket);
  const { question, reveal, phase } = quiz;
  const pressure = useClassroomPressure();
  const previousStandings = usePreviousRevealStandings(reveal);
  const showRail = phase === 'reveal' && !!reveal && reveal.standings.length > 0 && !(pressure && isLeaderboardHidden(pressure));

  const juice = useVocabQuizJuice({
    surface: 'host',
    phase,
    paused: quiz.paused,
    questionNumber: quiz.questionNumber,
    totalQuestions: quiz.totalQuestions,
    secondsLeft: quiz.secondsLeft,
    myAnswer: null,
    myStreak: 0,
    reveal,
    myCorrectCount: 0,
  });

  // Local countdown over the reveal beat, so the 3-2-1 ticks without a second
  // event per second on the wire. Re-anchored on every reveal, so a pause or a
  // reconnect cannot leave it counting a beat that already ended.
  const [nextInSec, setNextInSec] = useState(0);
  useEffect(() => {
    if (phase !== 'reveal' || !reveal) {
      setNextInSec(0);
      return;
    }
    const endsAt = Date.now() + reveal.nextInMs;
    const tickOnce = () => setNextInSec(Math.ceil(Math.max(0, endsAt - Date.now()) / 1000));
    tickOnce();
    const id = setInterval(tickOnce, 200);
    return () => clearInterval(id);
  }, [phase, reveal]);

  const choices = question?.choices ?? [];
  const roomSize = quiz.standings.length || playerCount || 0;
  const liveDistribution = quiz.lockIn?.distribution ?? new Array(choices.length).fill(0);
  const urgent = quiz.secondsLeft <= 5 && quiz.secondsLeft > 0;

  // Lexi on the wall, reacting to the ROOM rather than to any one student:
  // she panics as the clock runs out, throws her arms up on a clean sweep, and
  // takes the trophy at the end. Blooket's question screen carries no character
  // at all — this is the difference between a scoreboard and a host.
  const roomMascot: ExtendedMascotVariant =
    phase === 'ended'
      ? 'trophy'
      : juice.sweep
        ? 'celebration'
        : phase === 'reveal'
          ? 'encouraging'
          : urgent
            ? 'panic'
            : 'thinking';

  return (
    // A classroom room is TV mode even when the teacher runs it from a phone,
    // so below md the wall's no-scroll lock becomes a scroll: a phone cannot
    // fit a 16:9 layout and clipping REMATCH/the podium is worse than scrolling.
    <div
      data-testid="vocab-quiz-host"
      className="flex-1 flex flex-col min-h-0 overflow-y-auto bg-neo-navy edu-sky:bg-edu-page text-neo-white edu-sky:text-edu-ink p-3 gap-3 md:p-6 md:gap-5"
    >
      <header className="flex items-center gap-2 md:gap-4 flex-wrap shrink-0">
        <VocabQuizMascotFace
          face={roomMascot}
          className="size-10 md:size-16"
          shape="rounded-square"
          bg="elevated"
          alt={t('vocabQuiz.mascot.alt')}
        />
        {/* A question counter on a finished round is chrome from a screen that
            no longer exists; the finale below carries its own headline. The
            join code stays, because a phone that lost the room mid-celebration
            is the commonest reason a student is stuck. */}
        {phase !== 'ended' && (
          <span className="font-neo-display font-bold text-lg md:text-2xl text-neo-white/70 edu-sky:text-edu-ink/70">
            {t('vocabQuiz.progress', {
              current: quiz.questionNumber || 1,
              total: quiz.totalQuestions || 1,
            })}
          </span>
        )}
        {typeof playerCount === 'number' && (
          <span className="flex items-center gap-2 text-base md:text-xl text-neo-white/70 edu-sky:text-edu-ink/70">
            <Users className="w-6 h-6" aria-hidden />
            {playerCount}
          </span>
        )}
        {/* How much of the room has committed — the number a teacher watches to
            decide whether to let the clock run out or cut to the reveal. */}
        {phase === 'question' && quiz.lockIn && quiz.lockIn.total > 0 && (
          <span className="rounded-neo border-[2px] border-neo-cream edu-sky:border-edu-line bg-neo-navy-elevated edu-sky:bg-edu-surface px-2 py-1 md:px-4 md:py-1.5 font-neo-display font-bold text-base md:text-xl tabular-nums text-neo-cyan edu-sky:text-edu-cyan-ink">
            {t('vocabQuiz.lockedInCount', { locked: quiz.lockIn.locked, total: quiz.lockIn.total })}
          </span>
        )}
        <span className="ms-auto flex items-center gap-2 md:gap-3">
          <span className="font-neo-body text-sm md:text-lg text-neo-white/70 edu-sky:text-edu-ink/70">{t('vocabQuiz.host.joinCode')}</span>
          <span className="rounded-neo border-[2px] border-neo-black bg-neo-lime px-3 py-1 md:px-5 md:py-2 font-neo-display font-bold text-xl md:text-3xl tracking-wider md:tracking-widest text-neo-black shadow-hard">
            {joinCode}
          </span>
        </span>
      </header>

      {phase !== 'ended' && <ClassroomBossBar boss={quiz.boss} phase={phase} surface="host" t={t} />}

      {phase === 'question' && (
        <div
          className={cn(
            'h-5 w-full shrink-0 rounded-neo border-[2px] border-neo-cream edu-sky:border-edu-line bg-neo-navy-elevated edu-sky:bg-edu-surface overflow-hidden',
            juice.ticking && 'animate-pulse'
          )}
          role="timer"
          aria-label={t('vocabQuiz.timeLeft', { seconds: quiz.secondsLeft })}
        >
          <div
            className={cn('h-full transition-[width] duration-100 ease-linear', urgent ? 'bg-neo-orange' : 'bg-neo-cyan')}
            style={{ width: `${Math.max(0, Math.min(1, quiz.fractionLeft)) * 100}%` }}
          />
        </div>
      )}

      {quiz.paused && (
        <div className="flex items-center gap-3 shrink-0 rounded-neo border-[2px] border-neo-black bg-neo-purple px-5 py-4 text-neo-black shadow-hard">
          <PauseCircle className="w-8 h-8 shrink-0" aria-hidden />
          <span className="font-neo-display font-bold text-2xl">{t('vocabQuiz.paused')}</span>
        </div>
      )}

      {phase === 'idle' && (
        <p className="flex-1 grid place-items-center text-center font-neo-body text-lg md:text-2xl text-neo-white/70 edu-sky:text-edu-ink/70">
          {t('vocabQuiz.host.waiting')}
        </p>
      )}

      {(phase === 'question' || phase === 'reveal') && question && (
        <div className="flex flex-col gap-3 md:gap-5 md:flex-1 md:min-h-0 md:overflow-hidden">
          <div className="shrink-0 rounded-neo border-[2px] border-neo-cream edu-sky:border-edu-line bg-neo-navy-elevated edu-sky:bg-edu-surface p-4 md:p-6 shadow-hard">
            <p className="text-sm font-bold uppercase tracking-widest text-neo-cyan edu-sky:text-edu-cyan-ink mb-2">
              {t(`vocabQuiz.focus.${question.focus}`)}
            </p>
            <p className="font-neo-display font-bold text-2xl md:text-4xl leading-snug break-words">{question.prompt}</p>
          </div>

          <div data-testid="vq-reveal-row" className="flex flex-col gap-3 md:flex-1 md:min-h-0 lg:flex-row lg:gap-5">
            <div className="flex flex-col md:flex-1 md:min-h-0 lg:min-w-0">
              <VocabQuizChoiceBars
                choices={choices}
                distribution={reveal ? reveal.distribution : liveDistribution}
                totalPlayers={roomSize}
                answerIndex={reveal ? reveal.answerIndex : null}
                sweep={juice.sweep}
                t={t}
              />
            </div>
            {showRail && reveal && (
              <VocabQuizRankRail key={reveal.index} previous={previousStandings} standings={reveal.standings} t={t} className="md:max-lg:hidden lg:w-[22rem] lg:shrink-0" />
            )}
          </div>

          {reveal?.definition && (
            <p className="font-neo-body text-base md:text-xl text-neo-white/80 edu-sky:text-edu-ink/80">
              <span className="font-bold text-neo-cyan edu-sky:text-edu-cyan-ink">{reveal.word}</span>
              <span className="mx-2">—</span>
              {reveal.definition}
            </p>
          )}

          {/* The beat between questions: a countdown that teases the word the
              class is about to meet, rather than three dead seconds. */}
          {phase === 'reveal' && reveal && (
            <div className="mt-auto shrink-0">
              <VocabQuizNextUp
                secondsLeft={nextInSec}
                hint={reveal.nextHint ?? null}
                isLast={reveal.isLast}
                t={t}
              />
            </div>
          )}
        </div>
      )}

      {/* The payoff the whole round was building towards: the class's own three
          numbers, Lexi with the trophy, and the podium — not a list under a
          heading. See VocabQuizFinale. */}
      {phase === 'ended' && <ClassroomBossOutcome boss={quiz.boss} tone="calm" t={t} />}
      {phase === 'ended' && (
        <VocabQuizFinale
          standings={quiz.standings}
          avatars={avatars}
          totalQuestions={quiz.totalQuestions}
          onPlayAgain={onPlayAgain}
          onBackToClass={onBackToClass}
          bossShown={!!quiz.boss}
          t={t}
        />
      )}

      {/* Treasure chest ticker — shows steals and swaps during the round */}
      <TreasureChestTicker chestEvents={quiz.chestEvents} t={t} />
    </div>
  );
}

export default VocabQuizHostView;
