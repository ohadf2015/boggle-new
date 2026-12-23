'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { EducationHeader } from '@/components/education/EducationHeader';
import { sanitizeGameCode } from '@/lib/multiplayer/sanitizeGameCode';
import { validateGameCode } from '@/utils/validation';
import { cn } from '@/lib/utils';
import { TV_STAGE_ZOOM_CLASS } from '@/components/education/lobby/tvStageScale';
import { m } from 'framer-motion';
import { EducationFooter } from '@/components/education/EducationFooter';
import { EduMascot } from '@/components/education/EduMascot';
import { ClassroomGuestDemoNextSteps } from '@/components/education/ClassroomGuestDemoNextSteps';
import { ClassroomGuestDemoCodeTiles } from '@/components/education/ClassroomGuestDemoCodeTiles';
import { ClassGameTeacherChoice } from '@/components/education/ClassGameTeacherChoice';
import { readClassGameEntry } from '@/lib/education/classGameEntry';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { EDU_MOTION, pressClasses, pressMotion, Reveal, useReducedMotionSafe } from '@/components/education/motion';

/**
 * The signed-out class game screen: a teacher starts a game, or anyone with a code joins.
 * A tap on one of our start buttons puts the teacher first; everyone else gets the code box first.
 * The code path is class code, then `/join/[code]`, then a display name: never an email or a
 * password, which is what the "no sign-up" links promise.
 */
export function ClassroomGuestDemo() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const isRTL = language === 'he';
  const reduced = useReducedMotionSafe();
  const [entry] = useState(readClassGameEntry);
  const teacherLeads = entry.lead === 'teacher';
  const [code, setCode] = useState('');
  const [errorKey, setErrorKey] = useState<string | null>(null);

  useEffect(() => {
    trackGrowthEvent('class_game_choice_viewed', { from_page: entry.fromPage, lead: entry.lead });
  }, [entry]);

  const submit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const clean = sanitizeGameCode(code).toUpperCase();
      const result = validateGameCode(clean);
      trackGrowthEvent('class_game_code_submitted', { from_page: entry.fromPage, lead: entry.lead, valid: result.isValid });
      if (!result.isValid) {
        setErrorKey(result.error || 'validation.gameCodeInvalid');
        return;
      }
      setErrorKey(null);
      router.push(`/${language}/join/${clean}`);
    },
    [code, entry, language, router],
  );

  const ready = validateGameCode(sanitizeGameCode(code)).isValid;
  const pose = errorKey ? 'error' : ready ? 'success' : 'welcome';

  const CodeHeading = teacherLeads ? 'h2' : 'h1';
  const teacherChoice = (
    <ClassGameTeacherChoice
      t={t}
      leads={teacherLeads}
      href={`/${language}/education/access?from=${encodeURIComponent(`/${language}/education/classroom-game${window.location.search}`)}`}
      onChoose={() => trackGrowthEvent('class_game_teacher_start_clicked', { from_page: entry.fromPage, lead: entry.lead })}
    />
  );

  return (
    <div className={cn('flex h-dvh min-h-0 flex-col overflow-hidden bg-edu-page text-edu-ink', isRTL && 'rtl')}>
      <EducationHeader compact showBackButton title={t('education.classroomGame.title')} />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-[var(--cookie-consent-height,0px)]">
      <div data-testid="guest-join-stage" className="flex w-full flex-[1_0_auto] flex-col items-center justify-center px-4 py-3 sm:pb-8 sm:pt-4">
        <div className={cn('grid w-full max-w-[37.5rem] gap-4 lg:max-w-[68rem] lg:grid-cols-2 lg:gap-8', teacherLeads ? 'lg:pt-[clamp(3rem,11dvh,7.5rem)]' : 'sm:pt-[clamp(3rem,11dvh,7.5rem)]', TV_STAGE_ZOOM_CLASS)}>
          {teacherLeads && teacherChoice}
          <form onSubmit={submit} className={cn('flex w-full', teacherLeads && 'sm:max-lg:mt-[clamp(4.5rem,12.5dvh,8.75rem)]')}>
            <div
              data-testid="guest-join-column"
              className="relative flex w-full flex-col justify-end gap-3 rounded-neo-xl border-[3px] border-edu-line bg-edu-surface p-4 shadow-[0_8px_0_0] shadow-neo-purple sm:gap-5 sm:px-8 sm:pb-7 sm:pt-[clamp(2.75rem,8dvh,5.5rem)]"
            >
              <m.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-fit -translate-y-[62%] max-sm:hidden"
                initial={reduced ? false : { scale: 0.8, rotate: -6 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={reduced ? { duration: 0 } : EDU_MOTION.spring.pop}
              >
                <m.div
                  animate={reduced ? { y: 0 } : { y: [0, -6, 0] }}
                  transition={reduced ? { duration: 0 } : { duration: 2.4, ease: 'easeInOut', repeat: Infinity }}
                >
                  <m.div
                    key={pose}
                    initial={reduced ? false : { scale: 0.86, rotate: pose === 'error' ? 4 : -4 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={reduced ? { duration: 0 } : EDU_MOTION.spring.pop}
                  >
                    <EduMascot moment={pose} size={256} className="size-[clamp(6.5rem,19dvh,13.5rem)]" />
                  </m.div>
                </m.div>
              </m.div>
              <Reveal delay={0.08} className="text-center">
                <CodeHeading className="text-balance font-neo-display text-[1.75rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-4xl">
                  {t(teacherLeads ? 'joinByCode.codeTitle' : 'joinByCode.title')}
                </CodeHeading>
                <ClassroomGuestDemoLive label={t('joinByCode.waiting')} reduced={reduced} />
              </Reveal>
              <div className="flex flex-col gap-4">
                <ClassroomGuestDemoCodeTiles
                  code={code}
                  onChange={(value) => {
                    setCode(sanitizeGameCode(value));
                    if (errorKey) setErrorKey(null);
                  }}
                  label={t('joinByCode.placeholder')}
                  error={!!errorKey}
                  ready={ready}
                  reduced={reduced}
                  describedBy={errorKey ? 'guest-join-error' : undefined}
                />
                {errorKey && (
                  <p id="guest-join-error" role="alert" className="-mt-1 text-center text-sm font-bold text-neo-red">
                    {t(errorKey)}
                  </p>
                )}
                {/* aria-disabled, not disabled: a tap on an unfinished code still says what is wrong. */}
                <m.button
                  type="submit"
                  data-testid="guest-join-submit"
                  data-ready={ready ? 'true' : 'false'}
                  aria-disabled={ready ? 'false' : 'true'}
                  {...pressMotion(reduced || !ready)}
                  className={cn(
                    'block min-h-12 w-full rounded-neo-lg border-[3px] px-6 py-2 sm:py-3 font-neo-display text-lg font-black uppercase tracking-[0.12em] sm:min-h-16 sm:text-xl lg:min-h-[4.5rem] lg:text-2xl',
                    'transition-[filter,background-color,color,box-shadow,border-color] duration-200 motion-reduce:transition-none',
                    ready
                      ? cn(pressClasses(4), 'border-neo-black bg-neo-lime text-neo-black shadow-neo-lime-dark')
                      : 'cursor-not-allowed border-neo-lime/70 bg-neo-lime/10 text-edu-lime-ink shadow-[0_4px_0_0] shadow-neo-lime-dark/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan',
                  )}
                >
                  {t('joinByCode.submit')}
                </m.button>
              </div>
              <div className="max-sm:hidden">
                <ClassroomGuestDemoNextSteps t={t} ready={ready} />
              </div>
            </div>
          </form>
          {!teacherLeads && teacherChoice}
        </div>
      </div>
      <EducationFooter />
      </div>
    </div>
  );
}

function ClassroomGuestDemoLive({ label, reduced }: { label: string; reduced: boolean }) {
  return (
    <p data-testid="guest-join-live" className="mx-auto mt-1.5 flex w-fit max-w-full items-center justify-center gap-2 text-center font-neo-body text-sm font-bold leading-snug text-edu-ink/85 sm:gap-2.5 sm:text-lg lg:text-xl">
      <span aria-hidden="true" className="relative flex size-3 shrink-0 items-center justify-center max-sm:hidden">
        {!reduced && (
          <m.span
            className="absolute inset-0 rounded-full border-2 border-neo-lime"
            animate={{ scale: [1, 2.2] }}
            transition={{ duration: 1.4, ease: 'easeOut', repeat: Infinity, repeatDelay: 0.4 }}
          />
        )}
        <span className="size-3 rounded-full bg-neo-lime" />
      </span>
      <span className="min-w-0">{label}</span>
    </p>
  );
}
