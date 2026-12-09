'use client';

import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useStudentClassroom } from '@/hooks/useStudentClassroom';
import { EDU_MASCOT } from '@/lib/education/mascotArt';
import { DeadEndPracticeLink } from '@/components/education/join/DeadEndPracticeLink';
import { safeCapture } from '@/lib/education/telemetryCore';

interface ClassroomGameEndedStateProps {
  /** The room the student tried to reach; empty when unknown. */
  roomCode: string;
  message: string;
  hubHref: string;
  onRetry: (roomCode: string) => void;
  /** One-tap restart using the same roster and words when state is unrecoverable. */
  onRestart?: (roomCode: string) => void;
}

const ACTION =
  'flex min-h-12 w-full items-center justify-center rounded-neo border-[3px] border-neo-black px-6 py-3 font-neo-display font-black text-neo-black shadow-edu-lip-sm transition hover:shadow-hard-pressed active:translate-x-[2px] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-black';
const SECONDARY = `${ACTION} bg-edu-paper`;
const PRIMARY = `${ACTION} bg-neo-lime`;

export function ClassroomGameEndedState({ roomCode, message, hubHref, onRetry, onRestart }: ClassroomGameEndedStateProps) {
  const { t, language } = useLanguage();
  const { classroomId, isLoading } = useStudentClassroom();

  return (
    <div
      role="alertdialog"
      aria-labelledby="classroom-game-ended-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-neo-navy edu-sky:bg-edu-page px-4"
    >
      <div className="relative w-full max-w-sm rounded-neo-lg border-[3px] border-neo-black bg-edu-surface px-6 pb-6 pt-16 text-neo-black shadow-edu-lip">
        {/* eslint-disable-next-line @next/next/no-img-element -- mascot art map path, decorative */}
        <img
          src={EDU_MASCOT.empty}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 start-1/2 size-28 -translate-x-1/2 select-none drop-shadow-[3px_3px_0_rgb(var(--neo-black))] rtl:translate-x-1/2"
        />
        <h1 id="classroom-game-ended-title" className="mb-2 font-neo-display text-2xl font-black">
          {t('education.student.gameEnded.title')}
        </h1>
        <p className="mb-5 font-neo-body text-neo-black/80">{message}</p>
        <div className="flex flex-col gap-3">
          {onRestart && roomCode && (
            <button
              type="button"
              data-testid="ended-restart"
              onClick={() => onRestart(roomCode)}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-neo border-[3px] border-neo-black bg-neo-lime px-6 py-3 font-neo-display font-black text-neo-black shadow-edu-lip-sm transition hover:shadow-hard-pressed active:translate-x-[2px] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-black"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              {t('education.student.gameEnded.restart')}
            </button>
          )}
          {/* An enrolled class usually plays on in the teacher's next game, so the class comes before solo practice. */}
          {!isLoading && classroomId && (
            <Link
              data-testid="ended-primary"
              href={hubHref}
              onClick={() => safeCapture('edu_dead_end_recovered', { state: 'room_gone', target: 'class_hub' })}
              className={PRIMARY}
            >
              {t('education.student.gameEnded.toClass')}
            </Link>
          )}
          {isLoading || classroomId ? (
            <DeadEndPracticeLink
              state="room_gone"
              variant="quiet"
              className="w-full justify-center self-stretch border-[3px] border-neo-black bg-edu-paper text-neo-black shadow-edu-lip-sm edu-sky:bg-edu-paper edu-sky:text-neo-black focus-visible:outline-neo-black"
            />
          ) : (
            <DeadEndPracticeLink state="room_gone" className="bg-neo-lime text-neo-black focus-visible:outline-neo-black" />
          )}
          {!isLoading && !classroomId && (
            <Link data-testid="ended-primary" href={`/${language}/join`} className={SECONDARY}>
              {t('education.student.gameEnded.newCode')}
            </Link>
          )}
          {/* Kept for a room that dropped on a restart and is re-hosted under the same code; quiet, because after a teacher ends the class it can only fail. */}
          {roomCode && (
            <button
              type="button"
              onClick={() => onRetry(roomCode)}
              className="mx-auto inline-flex min-h-11 items-center justify-center gap-1.5 rounded-neo px-3 font-neo-display text-sm font-black text-neo-black underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-black"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('education.student.gameEnded.retry')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ClassroomGameEndedState;
