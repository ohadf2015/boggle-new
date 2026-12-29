'use client';

import type { ClassroomWithMembers as Classroom } from '@/lib/supabase/education';
import type { TeacherProState } from '@/hooks/useTeacherPro';
import type { useTeacherWeekStats } from '@/hooks/useTeacherWeekStats';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { ClassroomWeekPanel } from '../digest/ClassroomWeekPanel';
import { EndedCodeTriesNotice } from '../hq/EndedCodeTriesNotice';
import { belowStudentGoal } from '../hq/studentGoal';
import { HomeClassMeta } from './HomeClassList';
import { HomeDeskBoard, type HomeDeskBoardProps } from './HomeDeskBoard';
import { HomeHero } from './HomeHero';
import { HomeJoinGoal } from './HomeJoinGoal';
import { HomeNextLesson } from './HomeNextLesson';
import { HomeWeekChallenge, type HomeWeekChallengeProps } from './HomeWeekChallenge';
import { RehearseWithBotsButton } from './RehearseWithBotsButton';
import { RepeatClassNudge } from './RepeatClassNudge';
import { TryAsStudentLink } from './TryAsStudentLink';
import { WaitingStudentsNudge } from './WaitingStudentsNudge';
import { HERO_SECONDARY, HERO_SECONDARY_WRAP } from './homeStyles';
import type { HomeWeekLoopState } from './useHomeWeekLoop';

export interface HomeClassDeskProps {
  classrooms: Classroom[];
  /** The class on the desk; every block below follows it. */
  classroom: Classroom;
  onSelect: (id: string) => void;
  pro: TeacherProState;
  week: Pick<ReturnType<typeof useTeacherWeekStats>, 'status' | 'summary'>;
  loop: HomeWeekLoopState;
  /** A few student ids per class, for the avatars. */
  studentPreview: Record<string, string[]> | null;
  /** null for a free teacher or an empty class. */
  roster: HomeDeskBoardProps['roster'];
  lessons: HomeWeekChallengeProps['lessons'];
  classLanguage: string;
  newClassHref: string;
  resultsHref: string;
  onOpenResults: () => void;
  /** Opens the assignment creator, on this list when one is given. */
  onAssign: (listId?: string) => void;
  greeting: string;
  language: string;
  nowMs: number;
  t: (key: string, params?: Record<string, string | number>) => string;
}

/** Everything on Teacher Home about one class: the hero, then what that class needs next. */
export function HomeClassDesk(props: HomeClassDeskProps) {
  const { classrooms, classroom, onSelect, pro, week, loop, studentPreview, greeting, newClassHref, language, nowMs, t } = props;
  const classroomIds = classrooms.map((c) => c.id);
  const empty = classroom.member_count === 0;
  const onFreePlan = !pro.loading && !pro.hasPro;

  return (
    <>
      <WaitingStudentsNudge
        classroomIds={classroomIds}
        selectedId={classroom.id}
        language={language}
        t={t}
        fallback={<RepeatClassNudge classrooms={classrooms} selectedId={classroom.id} language={language} t={t} />}
      />
      <div data-tm>
        <HomeHero
          classrooms={classrooms}
          selectedId={classroom.id}
          onSelect={onSelect}
          language={language}
          t={t}
          eyebrow={greeting}
          rehearse={empty ? (
            <RehearseWithBotsButton
              classroomId={classroom.id}
              source="hq"
              language={language}
              t={t}
              withSeat
              label={t('eduShell.home.practice.cta')}
              className={HERO_SECONDARY_WRAP}
              buttonClassName={HERO_SECONDARY}
            />
          ) : <TryAsStudentLink classroomId={classroom.id} language={language} t={t} />}
          newClassHref={newClassHref}
          classesHref={`/${language}/teacher/classroom`}
          capLabel={onFreePlan ? t('eduShell.setup.capMeter', { count: classrooms.length, limit: FREE_TIER_LIMITS.classes }) : undefined}
          classLimit={onFreePlan ? FREE_TIER_LIMITS.classes : null}
          meta={
            <HomeClassMeta
              previewIds={studentPreview?.[classroom.id] ?? []}
              memberCount={classroom.member_count ?? 0}
              createdAt={classroom.created_at}
              played={week.summary?.lastPlayedAt[classroom.id]}
              pending={week.status === 'loading'}
              failed={week.status === 'error'}
              language={language}
              nowMs={nowMs}
              t={t}
            />
          }
          replay={loop.replay}
          joinGoal={belowStudentGoal(classroom.member_count) ? <HomeJoinGoal key={classroom.id} classroom={classroom} /> : undefined}
        />
      </div>
      {empty ? (
        // Results and the week challenge need students. Until someone joins, planning the first lesson is the next step.
        <>
          <NextLesson classroom={classroom} />
          <EndedCodeTriesNotice classroomId={classroom.id} pro={pro} />
        </>
      ) : (
        <ActiveClassBlocks {...props} classroomIds={classroomIds} />
      )}
    </>
  );
}

function NextLesson({ classroom }: { classroom: Classroom }) {
  return (
    <div data-tm className="empty:hidden">
      <HomeNextLesson classroomId={classroom.id} memberCount={classroom.member_count} />
    </div>
  );
}

function ActiveClassBlocks({
  classroom, classroomIds, pro, loop, roster, lessons, classLanguage, resultsHref, onOpenResults, onAssign, language, nowMs, t,
}: HomeClassDeskProps & { classroomIds: string[] }) {
  const assignLoopList = () => onAssign(loop.listId);
  const { ready, missed } = loop;
  return (
    <>
      <div data-tm>
        <HomeDeskBoard
          key={classroom.id}
          roster={roster}
          memberCount={classroom.member_count ?? 0}
          onOpenResults={onOpenResults}
          readyLabel={ready?.kind === 'counts' ? t('eduShell.home.loop.ready', { ready: ready.ready, total: ready.rated }) : null}
          readyEmpty={ready?.kind === 'noResults' ? t('eduShell.home.loop.readyEmpty') : null}
          missed={missed.length > 0 ? { count: missed.length, onHomework: assignLoopList } : null}
          onAssign={assignLoopList}
          onAssignAll={assignLoopList}
          language={language}
          nowMs={nowMs}
          t={t}
        />
      </div>
      <EndedCodeTriesNotice classroomId={classroom.id} pro={pro} />
      <div data-tm>
        <HomeWeekChallenge
          key={classroom.id}
          classroomId={classroom.id}
          classLanguage={classLanguage}
          lessons={lessons}
          preferredLessonId={loop.listId ?? null}
          resultsHref={resultsHref}
          onPickList={() => onAssign()}
          language={language}
          t={t}
        />
      </div>
      <NextLesson classroom={classroom} />
      <ClassroomWeekPanel classroomIds={classroomIds} focusId={classroom.id} focusName={classroom.name} language={language} t={t} />
    </>
  );
}
