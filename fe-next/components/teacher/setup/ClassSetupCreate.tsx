'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useClassrooms } from '@/hooks/useClassroom';
import { useLessons } from '@/hooks/useVocabularyLesson';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useTeacherAccess } from '@/lib/education/useTeacherAccess';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { hasProAccess, isFreePlanUsageBlocked } from '@/lib/education/teacherPlanGate';
import { trackEduClassroomCreated, trackEduFirstAssignmentCreated } from '@/lib/education/telemetry';
import { captureTeacherOnboardingFunnel, TEACHER_ONBOARDING_FUNNEL_EVENTS, teacherFunnelPlan } from '@/lib/education/teacherOnboardingFunnel';
import { assignStarterPack } from '@/lib/education/createLessonFromPack';
import { createLessonAndAssign } from '@/lib/education/createLessonWithAssignment';
import type { Language } from '@/lib/supabase/education/types';
import ClassLimitUpsellModal from '@/components/teacher/ClassLimitUpsellModal';
import { inviteHref } from '@/components/education/lobby/inviteLinks';
import { rememberCreatedClassroom } from '@/lib/education/createdClassroomHandoff';
import { ClassSetupDetails, type SetupBusy } from './ClassSetupDetails';
import { classCap, defaultClassLanguage, resolveClassName, type GradeBand } from './classSetupDefaults';
import { packsForLanguage, recommendedPack } from './starterPackPick';
import { readSetupWords, SETUP_MIN_OWN_WORDS, usesOwnWords } from './setupOwnWords';

type T = (key: string, params?: Record<string, string | number>) => string;

/** Class details in one step: the class, its join code and its first assignment (the picked pack) come out of one tap. */
export function ClassSetupCreate() {
  const { t: rawT, language } = useLanguage();
  const t = rawT as T;
  const router = useRouter();
  const { user } = useAuth();
  const { classrooms, createClassroom } = useClassrooms();
  const { createLesson } = useLessons();
  const { hasPro, status, loading: proLoading, accessTrialExpires } = useTeacherPro();
  const { trial, isLoading: accessLoading } = useTeacherAccess();

  const [name, setName] = useState('');
  const [grade, setGrade] = useState<GradeBand | null>(null);
  const [classLanguage, setClassLanguage] = useState<Language>(() => defaultClassLanguage(language));
  const [packKey, setPackKey] = useState<string | null>(null);
  const [ownText, setOwnText] = useState('');
  const [busy, setBusy] = useState<SetupBusy>(null);
  const inFlight = useRef(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState<{ currentCount: number; limit: number } | null>(null);
  const [trialAskDismissed, setTrialAskDismissed] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const proAccess = hasProAccess({ hasPro, accessTrialExpires: accessTrialExpires ?? null }, nowMs);

  const cap = proLoading ? null : classCap({ count: classrooms.length, hasPro: proAccess, limit: FREE_TIER_LIMITS.classes });
  // Expired trial: ask at the entrance to the NEXT class, never in front of the first one.
  const trialAskOpen = classrooms.length > 0 && !accessLoading && !proLoading && !hasPro && !!trial?.isExpired && !trialAskDismissed;

  const packs = packsForLanguage(classLanguage);
  const recommended = recommendedPack(classLanguage, grade);
  const pack = packs.find((p) => p.nameKey === packKey) ?? recommended;
  const own = useMemo(() => readSetupWords(ownText, classLanguage), [ownText, classLanguage]);
  const ownList = usesOwnWords(own.words);

  const create = useCallback(
    async (mode: Exclude<SetupBusy, null>) => {
      if (inFlight.current) return;
      if (isFreePlanUsageBlocked(proAccess, classrooms.length, FREE_TIER_LIMITS.classes)) {
        setLimitHit({ currentCount: classrooms.length, limit: FREE_TIER_LIMITS.classes });
        return;
      }
      inFlight.current = true;
      setBusy(mode);
      setErrorKey(null);
      const finalName = resolveClassName(name, grade, t, classrooms.map((c) => c.name));
      const result = await createClassroom(finalName, classLanguage);
      if (result.success && result.data?.join_code) {
        const classroomId = result.data.id;
        rememberCreatedClassroom(result.data);
        trackEduClassroomCreated({ classroomId, createdVia: 'dashboard', language: result.data.language ?? classLanguage });
        // teacherFunnelPlan, not a hasPro ternary: a trialing teacher must stay plan=trial.
        const funnelPlan = teacherFunnelPlan({ hasPro, status, loading: proLoading });
        captureTeacherOnboardingFunnel(TEACHER_ONBOARDING_FUNNEL_EVENTS.classroomCreated, {
          locale: language,
          plan: funnelPlan,
        });
        const teacherId = user?.id ?? '';
        const assigned = ownList
          ? await createLessonAndAssign({
              lesson: {
                name: t('eduShell.setup.words.listName', { date: new Date().toLocaleDateString(language, { month: 'short', day: 'numeric' }) }),
                language: classLanguage,
                words: own.words,
                classroomId,
              },
              teacherId,
              createLesson,
              locale: language,
              plan: funnelPlan,
            })
          : await assignStarterPack({ pack, title: t(pack.nameKey), classroomId, teacherId, createLesson, locale: language, plan: funnelPlan });
        if (assigned.assigned) {
          toast.success(t('teacher.assignment.created'));
          trackEduFirstAssignmentCreated({ classroomId });
          captureTeacherOnboardingFunnel(TEACHER_ONBOARDING_FUNNEL_EVENTS.assignmentCreated, {
            locale: language,
            plan: funnelPlan,
          });
        } else {
          toast.error(t('eduShell.setup.assignFailed'));
        }
        setBusy('done');
        const savedLessonId = assigned.success ? assigned.lesson?.id : null;
        const href = inviteHref(language, classroomId, ownList ? null : pack.nameKey);
        router.replace(savedLessonId ? `${href}&lessonId=${encodeURIComponent(savedLessonId)}` : href, { scroll: false });
        return;
      }
      inFlight.current = false;
      setBusy(null);
      if (result.code === 'CLASS_LIMIT_REACHED') {
        setLimitHit({ currentCount: result.currentCount ?? classrooms.length, limit: result.limit ?? FREE_TIER_LIMITS.classes });
        return;
      }
      setErrorKey('eduShell.setup.createFailed');
      toast.error(t('eduShell.setup.createFailed'));
    },
    [proAccess, classrooms, name, grade, t, createClassroom, classLanguage, language, hasPro, status, proLoading, router, pack, ownList, own.words, user?.id, createLesson],
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-3 sm:px-4 sm:py-6 lg:py-8 [@media(min-width:1024px)_and_(max-height:860px)]:py-3">
      <ClassSetupDetails
        name={name}
        onNameChange={setName}
        grade={grade}
        onGradeChange={setGrade}
        language={classLanguage}
        onLanguageChange={setClassLanguage}
        packs={packs}
        pack={pack}
        recommendedKey={recommended.nameKey}
        onPackChange={setPackKey}
        cap={cap}
        busy={busy}
        errorKey={errorKey}
        onStartLive={() => void create('live')}
        skipHref={`/${language}/teacher`}
        ownWords={{ text: ownText, onTextChange: setOwnText, count: own.words.length, dropped: own.dropped, droppedWords: own.droppedWords, min: SETUP_MIN_OWN_WORDS }}
        t={t}
      />
      {limitHit ? <ClassLimitUpsellModal isOpen onClose={() => setLimitHit(null)} currentCount={limitHit.currentCount} limit={limitHit.limit} /> : null}
      <ClassLimitUpsellModal
        isOpen={trialAskOpen}
        onClose={() => setTrialAskDismissed(true)}
        currentCount={classrooms.length}
        limit={FREE_TIER_LIMITS.classes}
        reason="trial_expired"
        onContinueFree={() => setTrialAskDismissed(true)}
      />
    </div>
  );
}

export default ClassSetupCreate;
