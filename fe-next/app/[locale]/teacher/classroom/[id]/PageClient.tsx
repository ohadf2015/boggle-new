'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { TeacherGate } from '@/components/education/TeacherGate';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { RosterRemoveButton } from '@/components/teacher/classroom/RosterRemoveButton';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { ClassPageSkeleton } from '@/components/teacher/routeLoading/TeacherSkeletons';
import { NeoButton } from '@/components/ui/button';
import { fetchWithAuth } from '@/utils/authFetch';
import { cn } from '@/lib/utils';
import { useClassrooms } from '@/hooks/useClassroom';
import { useAssignments } from '@/hooks/useAssignments';
import { useLessons } from '@/hooks/useVocabularyLesson';
import { teacherHostHref } from '@/lib/education/teacherHostHref';
import { useHomeRoster } from '@/components/teacher/home/HomeRosterLive';
import { HomeRosterFold } from '@/components/teacher/home/HomeRosterFold';
import { useHomeWeekLoop } from '@/components/teacher/home/useHomeWeekLoop';
import { HomeJoinGoal } from '@/components/teacher/home/HomeJoinGoal';
import { TryAsStudentLink } from '@/components/teacher/home/TryAsStudentLink';
import { belowStudentGoal } from '@/components/teacher/hq/studentGoal';
import { HomeShareSheet } from '@/components/teacher/home/HomeShareSheet';
import { ClassPageView } from '@/components/teacher/classroom/page/ClassPageView';
import { ClassroomProOffer } from '@/components/teacher/classroom/ClassroomProOfferBanner';
import { classWordLists } from '@/components/teacher/classroom/page/classWordLists';
import { NB_PANEL, NB_SECONDARY } from '@/components/teacher/nb/nbStyles';
import { teacherResultsHref } from '@/lib/education/teacherResultsHref';

type T = (key: string, params?: Record<string, string | number>) => string;

export default function ClassPageClient({ classroomId }: { classroomId: string }) {
  const { t } = useLanguage();
  return (
    <EducationShell scrollRegionLabel={t('teacher.nav.classes')} contentClassName="p-4 sm:p-6 lg:px-8 lg:py-5">
      <TeacherGate loadingFallback={<ClassPageSkeleton />}>
        <ClassPage classroomId={classroomId} />
      </TeacherGate>
    </EducationShell>
  );
}

function ClassPage({ classroomId }: { classroomId: string }) {
  const { t: rawT, language } = useLanguage();
  const t = rawT as T;
  const { classrooms, isLoading, error, refresh } = useClassrooms();
  const classroom = classrooms.find((c) => c.id === classroomId);
  if (!classroom && isLoading) return <ClassPageSkeleton />;
  if (!classroom && error) {
    return (
      <div role="alert" className={cn(NB_PANEL, 'mx-auto my-6 flex max-w-md flex-col items-center gap-3 p-6 text-center')}>
        <p className="font-neo-display text-lg font-bold text-edu-ink">{t('education.errors.serverUnavailable')}</p>
        <NeoButton variant="secondary" data-testid="class-page-retry" onClick={() => void refresh()} className="w-full">
          {t('teacher.lastGame.retry')}
        </NeoButton>
      </div>
    );
  }
  if (!classroom?.join_code) {
    return (
      <div role="alert" className={cn(NB_PANEL, 'mx-auto my-6 flex max-w-md flex-col items-center gap-3 p-6 text-center')}>
        <p className="font-neo-display text-lg font-bold text-edu-ink">{t('education.classroomGame.classroomNotFound')}</p>
        <Link href={`/${language}/teacher/classroom`} className={cn(NB_SECONDARY, 'w-full')}>
          {t('eduShell.home.yourClasses')}
        </Link>
      </div>
    );
  }
  return <ClassPageLoaded classroom={{ ...classroom, join_code: classroom.join_code }} t={t} language={language} classroomCount={classrooms.length} />;
}

interface LoadedProps {
  classroom: { id: string; name: string; join_code: string; language?: string | null; member_count?: number | null; created_at?: string };
  t: T;
  language: string;
  classroomCount: number;
}

function ClassPageLoaded({ classroom, t, language, classroomCount }: LoadedProps) {
  const router = useRouter();
  const [nowMs] = useState(() => Date.now());
  const roster = useHomeRoster(classroom.id, nowMs);
  const { assignments, isLoading: assignmentsLoading } = useAssignments(classroom.id);
  const { lessons, isLoading: lessonsLoading } = useLessons();
  const loop = useHomeWeekLoop({ classroomId: classroom.id, fresh: false, lessons, lessonsReady: !lessonsLoading, language, nowMs, t });
  const lists = useMemo(() => classWordLists(assignments, lessons, classroom.id), [assignments, lessons, classroom.id]);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [removed, setRemoved] = useState<readonly string[]>([]);
  const [erase, setErase] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.hash === '#delete') document.getElementById('delete')?.scrollIntoView({ block: 'center' });
  }, []);

  const handleDelete = async () => {
    if (working) return;
    setWorking(true);
    setError(null);
    try {
      const res = await fetchWithAuth(`/api/education/classroom/${classroom.id}${erase ? '?records=1' : ''}`, { method: 'DELETE', requireSession: true });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(typeof body?.error === 'string' ? body.error : t('teacher.classroom.error.deleteFailed'));
        setWorking(false);
        return;
      }
      router.push(`/${language}/teacher/classroom`);
    } catch {
      setError(t('teacher.classroom.error.deleteFailed'));
      setWorking(false);
    }
  };

  return (
    <main>
      <ClassPageView
        classroom={{ ...classroom, member_count: classroom.member_count == null ? classroom.member_count : Math.max(0, classroom.member_count - removed.length) }}
        language={language}
        classesHref={`/${language}/teacher/classroom`}
        startHref={teacherHostHref(language, { classroomId: classroom.id })}
        resultsHref={teacherResultsHref(language, classroom.id)}
        libraryHref={`/${language}/teacher/curriculum`}
        roster={<HomeRosterFold
          rows={roster.rows?.filter((r) => !removed.includes(r.id)) ?? null}
          footer={(row) => <RosterRemoveButton key={row.id} wide classroomId={classroom.id} studentId={row.id} name={row.name} onRemoved={(id) => setRemoved((ids) => [...ids, id])} />}
          failed={roster.failed} filterable language={language} nowMs={nowMs} t={t} />}
        lists={lists}
        listsLoading={assignmentsLoading || lessonsLoading}
        lastGame={loop.last}
        replay={loop.replay}
        rehearse={<TryAsStudentLink classroomId={classroom.id} language={language} t={t} />}
        joinGoal={belowStudentGoal(classroom.member_count ?? undefined) ? <HomeJoinGoal classroom={classroom} track={false} /> : undefined}
        onShare={() => setShareOpen(true)}
        onRequestDelete={() => { setErase(false); setConfirmOpen(true); }}
        proOffer={
          <ClassroomProOffer
            usage={{
              classroomCount,
              studentCount: classroom.member_count ?? 0,
              assignmentCount: assignments.length,
            }}
          />
        }
        t={t}
      />
      {error ? <p className="mt-2 text-center text-sm font-bold text-neo-red" role="alert">{error}</p> : null}
      <HomeShareSheet classroom={classroom} open={shareOpen} onOpenChange={setShareOpen} uiLanguage={language} t={t} />
      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('teacher.classroom.delete')}
        description={t('teacher.classroom.confirmDelete')}
        option={{ label: t('teacher.classroom.eraseRecords'), checked: erase, onChange: setErase }}
        confirmText={working ? t('common.loading') : t('teacher.classroom.delete')}
        cancelText={t('common.cancel')}
        onConfirm={handleDelete}
        variant="danger"
      />
    </main>
  );
}
