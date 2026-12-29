'use client';

import { useCallback, useEffect, useRef } from 'react';
import { trackTeacherOnboardingStep } from '@/lib/education/telemetry';
import { trackFirstRoundGuideClicked, trackFirstRoundGuideShown } from '@/lib/education/firstRoundGuideTelemetry';
import { captureTeacherOnboardingCompletedIfOpened, captureTeacherOnboardingOpened } from '@/lib/education/teacherOnboardingGate';

/** Home only guides the first step; the class-ready page carries the teacher through the rest. */
const GUIDE = { surface: 'home', step: 'createClass' } as const;
const CHECKLIST_STEP = 'create_classroom';

/** Measures a teacher's first run on Home: the guide was seen, pressed, and the whole first run finished. */
export function useFirstRunFunnel({ guideShown, complete, teacherId, classroomId, locale }: {
  guideShown: boolean;
  complete: boolean;
  teacherId: string | undefined;
  classroomId: string | null;
  locale: string;
}): { onGuideStart: () => void } {
  const shown = useRef(false);
  useEffect(() => {
    if (!guideShown || !teacherId || shown.current) return;
    shown.current = true;
    trackFirstRoundGuideShown({ ...GUIDE, locale, teacherId });
    captureTeacherOnboardingOpened({ ...GUIDE, locale, teacherId, classroomId: null });
    trackTeacherOnboardingStep({ step: CHECKLIST_STEP, action: 'view', teacherId, classroomId: null });
  }, [guideShown, teacherId, locale]);

  useEffect(() => {
    if (!complete || !teacherId) return;
    captureTeacherOnboardingCompletedIfOpened({ surface: 'home', step: 'tryDemo', locale, teacherId, classroomId });
  }, [complete, teacherId, classroomId, locale]);

  const onGuideStart = useCallback(() => {
    trackFirstRoundGuideClicked({ ...GUIDE, locale, teacherId });
    if (teacherId) trackTeacherOnboardingStep({ step: CHECKLIST_STEP, action: 'cta', teacherId, classroomId: null });
  }, [teacherId, locale]);

  return { onGuideStart };
}
