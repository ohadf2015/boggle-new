'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { useActiveClassroomGame, type ActiveGame } from '@/hooks/useActiveClassroomGame';
import { useClassroomRewardListener } from '@/hooks/useClassroomRewardListener';
import { useClassroomGameJoin } from '@/components/student/useClassroomGameJoin';
import { useClassroomAutoJoin } from '@/components/student/useClassroomAutoJoin';
import { useAcademyData } from './useAcademyData';
import { ReviewCountBridge } from './ReviewCountBridge';
import { QuestEntryBridge, type QuestEntry } from './QuestEntryBridge';
import { AcademyHubView, type AcademyHubProps } from './AcademyHubView';
import { useQuestBeta } from '@/components/education/wordQuest/useQuestBeta';

export type { AcademyHubProps } from './AcademyHubView';

type LiveState = { activeGame: ActiveGame | null; socket: Socket | null };
const NO_LIVE: LiveState = { activeGame: null, socket: null };

/** A sibling of the view, so a late classroom mounts the socket without remounting the hub. */
function LiveGameBridge({ classroomId, onChange }: { classroomId: string; onChange: (s: LiveState) => void }) {
  const { activeGame, socket } = useActiveClassroomGame(classroomId);
  useEffect(() => { onChange({ activeGame, socket }); }, [activeGame, socket, onChange]);
  useEffect(() => () => onChange(NO_LIVE), [onChange]);
  return null;
}

/** Student home: wires the live-game socket, acked join, lessons and rewards into the view. */
export function AcademyHub(props: AcademyHubProps) {
  const { userId, studentName, classroomId, level } = props;
  const [live, setLive] = useState<LiveState>(NO_LIVE);
  const liveGame = classroomId ? live.activeGame : null;
  const socket = classroomId ? live.socket : null;
  const base = useAcademyData(level);
  const [reviewCount, setReviewCount] = useState<number | null>(null);
  const reviewPending = !!base.reviewLessonId && reviewCount === null;
  const questBeta = useQuestBeta();
  const questLessons = useMemo(
    () => !questBeta ? [] : base.lessons.map((l) => ({ id: l.lessonId, wordCount: l.lesson?.words?.length ?? 0 })).filter((l) => l.wordCount > 0),
    [base.lessons, questBeta],
  );
  const [quest, setQuest] = useState<QuestEntry | null>(null);
  const data = useMemo(
    () => ({
      ...base,
      reviewCount: base.reviewLessonId ? reviewCount ?? 0 : 0,
      reviewPending,
      quest: questLessons.length ? quest ?? { lessonId: null, due: null } : null,
    }),
    [base, reviewCount, reviewPending, questLessons.length, quest],
  );
  const { join, isJoining, joinError } = useClassroomGameJoin({ activeGame: liveGame, socket, userId, username: studentName });
  const autoJoin = useClassroomAutoJoin({ activeGame: liveGame, join, isJoining });
  const { reward, clearReward } = useClassroomRewardListener(userId);

  return (
    <>
      {classroomId && <LiveGameBridge classroomId={classroomId} onChange={setLive} />}
      {questLessons.length > 0 && <QuestEntryBridge lessons={questLessons} onEntry={setQuest} />}
      {base.reviewLessonId && <ReviewCountBridge key={base.reviewLessonId} lessonId={base.reviewLessonId} onCount={setReviewCount} />}
      <AcademyHubView
        {...props}
        data={data}
        liveGame={liveGame}
        join={autoJoin.joinNow}
        autoJoinPending={!!autoJoin.pendingCode}
        onStayHere={autoJoin.stay}
        isJoining={isJoining}
        joinError={joinError}
        reward={reward}
        clearReward={clearReward}
      />
    </>
  );
}
