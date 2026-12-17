'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveClassroomGame } from '@/hooks/useActiveClassroomGame';
import { autoJoinableCode } from '@/components/student/useClassroomAutoJoin';
import { joinSuccessHref } from '@/lib/navigation/eduExitTargets';
import { safeCapture } from '@/lib/education/telemetryCore';
import { EDU_EVENTS } from '@/lib/analytics/eduEvents';
import { cn } from '@/lib/utils';
import { JoinNextAssignmentCta } from './JoinNextAssignmentCta';

const K = 'education.student.join';

interface Props {
  classroomId: string;
  /** The code they used belonged to a game that just ended. */
  endedSession?: boolean;
}

/**
 * A class join with no game open yet. The student stays here and is moved into
 * the teacher's game the moment it opens (same rule as the class page:
 * never a rehearsal, a locked lobby or a room that is not open yet).
 *
 * Dec 17 data: class code joiners who arrived while a game was open played
 * (36 of 37); those who arrived first and were sent to the class view mostly
 * never reached the game the teacher opened later (2 of 23 played).
 */
export function JoinClassWaiting({ classroomId, endedSession = false }: Props) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const { activeGame } = useActiveClassroomGame(classroomId);
  const gameCode = autoJoinableCode(activeGame);
  /** Set on mount, not during render: Date.now() is impure. */
  const shownAt = useRef<number | null>(null);
  const movedFor = useRef<string | null>(null);

  useEffect(() => {
    shownAt.current ??= Date.now();
    safeCapture(EDU_EVENTS.classWaitShown, { classroom_id: classroomId, ended_session: endedSession });
  }, [classroomId, endedSession]);

  useEffect(() => {
    if (!gameCode || movedFor.current === gameCode) return;
    movedFor.current = gameCode;
    safeCapture(EDU_EVENTS.classWaitGameFound, {
      classroom_id: classroomId,
      game_code: gameCode,
      waited_ms: Date.now() - (shownAt.current ?? Date.now()),
    });
    router.replace(joinSuccessHref(language, gameCode));
  }, [gameCode, classroomId, language, router]);

  const starting = !!gameCode;

  return (
    <div className="flex flex-col gap-4" data-testid="join-class-waiting">
      {endedSession && (
        <p data-testid="join-class-waiting-ended" className="font-neo-body text-base font-bold text-edu-ink lg:text-lg">
          {t(`${K}.flow.waitEnded`)}
        </p>
      )}
      <div
        role="status"
        aria-live="polite"
        data-testid={starting ? 'join-class-waiting-starting' : 'join-class-waiting-card'}
        className={cn(
          'flex flex-col gap-3 rounded-neo border-3 border-neo-black p-4 shadow-edu-lip lg:p-6',
          starting ? 'bg-neo-lime text-neo-navy' : 'bg-neo-cream text-neo-navy'
        )}
      >
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{ animationDelay: `${i * 160}ms` }}
                className={cn(
                  'size-3.5 rounded-full border-2 border-neo-black motion-safe:animate-bounce lg:size-4',
                  i === 0 ? 'bg-neo-pink' : i === 1 ? 'bg-neo-yellow' : 'bg-neo-cyan'
                )}
              />
            ))}
          </span>
          <p className="font-neo-display text-2xl font-black uppercase leading-tight lg:text-3xl">
            {t(starting ? `${K}.flow.successGame` : `${K}.flow.waitHeadline`)}
          </p>
        </div>
        {!starting && (
          <p className="font-neo-body text-base font-bold lg:text-lg">{t(`${K}.flow.waitSub`)}</p>
        )}
      </div>

      {!starting && (
        <div className="flex flex-col gap-2">
          <p className="font-neo-display text-sm font-black uppercase tracking-wide text-edu-ink/70">
            {t(`${K}.flow.waitMeanwhile`)}
          </p>
          <JoinNextAssignmentCta classroomId={classroomId} />
        </div>
      )}
    </div>
  );
}

export default JoinClassWaiting;
