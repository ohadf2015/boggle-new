'use client';

/** Joins run through the shared entry state so auto-join, host room creation and name submit match /multiplayer. */
import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { SlowJoinNotice } from '@/components/multiplayer/entry/SlowJoinNotice';
import ClassroomJoinNamePrompt from '@/components/multiplayer/ClassroomJoinNamePrompt';
import { useMultiplayerFlowState } from '@/components/multiplayer/useMultiplayerFlowState';
import type { MultiplayerFlowProps } from '@/components/multiplayer/MultiplayerFlow';
import { getStoredUsername } from '@/utils/profileStorage';
import { useHostCreateRefusal } from '@/app/[locale]/multiplayer/hostCreateRefusal';
import { teacherHostHref } from '@/lib/education/teacherHostHref';
import { clearSession } from '@/utils/session';
import { cn } from '@/lib/utils';
import { EDU_MASCOT } from '@/lib/education/mascotArt';
import { MAX_CLASSROOM_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';
import { LIVE_KEYFRAMES, PRESS, PRIMARY_BUTTON, type Translate } from './eduLiveStyles';
import ClassroomWaitStalled from './ClassroomWaitStalled';
import { useTeacherRoomTrouble, type TeacherRoomTrouble } from './useTeacherRoomTrouble';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

const TROUBLE_HINT: Record<TeacherRoomTrouble, string> = {
  'signed-out': 'education.errors.signInRequired',
  'sign-in-check': 'education.errors.signInCheckFailed',
  'no-answer': 'errors.notConnected',
};

interface EduLiveEntryProps {
  entry: MultiplayerFlowProps & { onStopJoining: (() => void) | null };
  /** The room code straight off the URL — known on the first render, unlike session state. */
  urlRoom: string | null;
  isHost: boolean;
  /** Seated as a watcher because every seat in the room is taken. */
  isSpectator?: boolean;
  language: string;
  t: Translate;
}

function Frame({ testId, mascot, children }: { testId: string; mascot: string; children: React.ReactNode }) {
  return (
    <div data-testid={testId} className="flex min-h-0 flex-1 items-center justify-center bg-edu-page px-4 py-8 text-edu-ink">
      <style>{LIVE_KEYFRAMES}</style>
      <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-neo-lg border-4 border-edu-line bg-edu-surface p-6 text-center shadow-hard-lg">
        {/* eslint-disable-next-line @next/next/no-img-element -- mascot art map path, decorative */}
        <img src={mascot} alt="" aria-hidden="true" className="size-28 select-none motion-safe:animate-[edu-live-bob_2.4s_ease-in-out_infinite]" />
        {children}
      </div>
    </div>
  );
}

/** Both ways out load this same address again: the socket only shows who the teacher is when it connects. */
function TeacherRoomTroubleScreen({ trouble, t }: { trouble: TeacherRoomTrouble; t: Translate }) {
  const [signInOpen, setSignInOpen] = useState(false);
  const signedOut = trouble === 'signed-out';
  const reload = () => window.location.reload();
  return (
    <Frame testId={`edu-live-host-${trouble}`} mascot={EDU_MASCOT.tip}>
      <h1 role="alert" className="font-neo-display text-2xl font-black">{t('eduLiveRoom.entry.hostRefusedTitle')}</h1>
      <p className="font-neo-body text-base font-bold text-edu-ink/80">{t(TROUBLE_HINT[trouble])}</p>
      <button type="button" data-testid="edu-live-host-way-out" onClick={signedOut ? () => setSignInOpen(true) : reload} className={cn(PRIMARY_BUTTON, PRESS, 'min-h-12 w-full px-5 text-lg')}>
        {t(signedOut ? 'teacher.checkoutReturn.signInCta' : 'eduLiveRoom.entry.hostRetry')}
      </button>
      {signInOpen && <AuthModal isOpen onClose={() => setSignInOpen(false)} initialMode="signin" audience="teacher" onAuthSuccess={reload} />}
    </Frame>
  );
}

function ActiveEntry({ entry, urlRoom, isHost, language, t }: Omit<EduLiveEntryProps, 'isSpectator'>) {
  const flow = useMultiplayerFlowState(entry);
  const room = entry.prefilledRoom || urlRoom || '';
  const lastRefusal = useHostCreateRefusal();
  const refusal = isHost && !entry.isJoining && lastRefusal?.code.toUpperCase() === room.toUpperCase() ? lastRefusal : null;
  const trouble = useTeacherRoomTrouble(isHost, refusal);

  if (trouble && refusal?.reason !== 'GAME_ENDED') return <TeacherRoomTroubleScreen trouble={trouble} t={t} />;

  if (flow.entryView === 'classroom-name' && room) {
    return (
      <div data-testid="edu-live-name" className="flex min-h-0 flex-1 flex-col bg-edu-page">
        <ClassroomJoinNamePrompt roomCode={room} onSubmit={flow.handleClassroomNameSubmit} initialName={getStoredUsername() || ''} disabled={entry.isJoining} />
      </div>
    );
  }

  if (refusal) {
    const ended = refusal.reason === 'GAME_ENDED';
    if (ended) {
      return (
        <Frame testId="edu-live-host-ended" mascot={EDU_MASCOT.tip}>
          <h1 role="alert" className="font-neo-display text-2xl font-black">{t('eduLiveRoom.entry.hostEndedTitle')}</h1>
          <p className="font-neo-body text-base font-bold text-edu-ink/80">{t('eduLiveRoom.entry.hostEndedHint')}</p>
          <Link
            href={teacherHostHref(language, {})}
            data-testid="edu-live-host-start-new"
            onClick={() => clearSession()}
            className={cn(PRIMARY_BUTTON, PRESS, 'min-h-12 w-full px-5 text-lg')}
          >
            {t('eduLiveRoom.entry.hostStartNew')}
          </Link>
        </Frame>
      );
    }
    const name = entry.displayName || getStoredUsername() || '';
    return (
      <Frame testId="edu-live-host-refused" mascot={EDU_MASCOT.tip}>
        <h1 role="alert" className="font-neo-display text-2xl font-black">{t('eduLiveRoom.entry.hostRefusedTitle')}</h1>
        <p className="font-neo-body text-base font-bold text-edu-ink/80">{t('eduLiveRoom.entry.hostRefusedHint')}</p>
        <button type="button" data-testid="edu-live-host-retry" onClick={() => entry.handleJoin(true, entry.defaultLanguage, room, `${name} Room`, name, { isPrivate: true, isClassroom: true })} className={cn(PRIMARY_BUTTON, PRESS, 'min-h-12 w-full px-5 text-lg')}>
          {t('eduLiveRoom.entry.hostRetry')}
        </button>
      </Frame>
    );
  }

  if (entry.waitingForTeacher && entry.waitStalled) {
    return (
      <Frame testId="edu-live-waiting-teacher" mascot={EDU_MASCOT.tip}>
        <ClassroomWaitStalled language={language} onRetry={entry.onWaitRetry} t={t} />
      </Frame>
    );
  }

  if (entry.waitingForTeacher) {
    return (
      <Frame testId="edu-live-waiting-teacher" mascot={EDU_MASCOT.tip}>
        <h1 className="font-neo-display text-2xl font-black">{t('eduLiveRoom.entry.waitingTeacher')}</h1>
        <p className="font-neo-body text-base font-bold text-edu-ink/80">{t('eduLiveRoom.entry.waitingTeacherHint')}</p>
        <span aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-edu-surface">
          <span className="block h-full w-1/3 animate-pulse rounded-full bg-neo-cyan motion-reduce:animate-none" />
        </span>
      </Frame>
    );
  }

  return (
    <Frame testId="edu-live-connecting" mascot={EDU_MASCOT.gameStart}>
      <p role="status" aria-live="polite" className="font-neo-display text-xl font-black">
        {t(isHost ? 'eduLiveRoom.entry.openingRoom' : 'eduLiveRoom.entry.connecting')}
      </p>
      <div aria-hidden="true" className="flex w-full flex-col gap-2">
        <span className="h-10 w-full animate-pulse rounded-neo bg-edu-surface motion-reduce:animate-none" />
        <span className="mx-auto h-4 w-2/3 animate-pulse rounded-full bg-edu-surface motion-reduce:animate-none" />
      </div>
      {entry.onStopJoining && <SlowJoinNotice onStop={entry.onStopJoining} />}
    </Frame>
  );
}

export default function EduLiveEntry({ entry, urlRoom, isHost, isSpectator = false, language, t }: EduLiveEntryProps) {
  if (isSpectator && !isHost) {
    return (
      <Frame testId="edu-live-room-full" mascot={EDU_MASCOT.tip}>
        <h1 role="status" aria-live="polite" className="font-neo-display text-2xl font-black">{t('eduLiveRoom.entry.roomFullTitle')}</h1>
        <p className="font-neo-body text-base font-bold text-edu-ink/80">{t('eduLiveRoom.entry.roomFullHint', { max: MAX_CLASSROOM_PLAYERS_PER_ROOM })}</p>
      </Frame>
    );
  }
  if (!urlRoom && !entry.prefilledRoom) {
    const href = isHost ? `/${language}/teacher` : `/${language}/join`;
    return (
      <Frame testId="edu-live-no-room" mascot={EDU_MASCOT.empty}>
        <h1 className="font-neo-display text-2xl font-black">{t('eduLiveRoom.entry.noRoomTitle')}</h1>
        <p className="font-neo-body text-base font-bold text-edu-ink/80">
          {t(isHost ? 'eduLiveRoom.entry.noRoomHost' : 'eduLiveRoom.entry.noRoomStudent')}
        </p>
        <Link href={href} data-testid="edu-live-no-room-cta" className={cn(PRIMARY_BUTTON, PRESS, 'min-h-12 w-full px-5 text-lg')}>
          {t(isHost ? 'eduLiveRoom.entry.toTeacher' : 'eduLiveRoom.entry.enterCode')}
        </Link>
      </Frame>
    );
  }
  return <ActiveEntry entry={entry} urlRoom={urlRoom} isHost={isHost} language={language} t={t} />;
}
