'use client';

import { useLayoutEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useClassrooms } from '@/hooks/useClassroom';
import { cn } from '@/lib/utils';
import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { CopyCode } from '@/components/home-preview/ClassroomStrip';
import type { TrialStatus } from '@/lib/education/trial';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { TrialPill } from './HomeEducationCard';
import motion from '@/components/home-preview/homeMotion.module.css';
import { teacherBarShown } from '@/components/home-preview/teacherBarHint';

interface TeacherClassEntryCardProps {
  trial: TrialStatus | null;
  /** Preview only: show this class instead of reading the teacher's list. */
  previewClass?: { id: string; name: string; join_code: string };
}

/**
 * A teacher's way into their class, riding the top of the home poster as one slim black bar
 * (the poster's own pill language): a cyan cap tile, the class, its join code and a lime arrow.
 * The whole bar opens the classroom; only the join code is its own button.
 */
export function TeacherClassEntryCard({ trial, previewClass }: TeacherClassEntryCardProps) {
  const { t, language } = useLanguage();
  const { classrooms } = useClassrooms();
  // Ordered newest-created first.
  const newest = previewClass ?? (classrooms[0] as { id: string; name: string; join_code: string } | undefined);
  // Takes over the room the poster held for it in the same paint, and remembers it for the next visit.
  useLayoutEffect(() => {
    if (!previewClass) teacherBarShown();
  }, [previewClass]);

  return (
    <div
      data-testid="home-teacher-class-card"
      className={cn(
        'group relative isolate flex min-h-[54px] w-full items-center gap-2.5 overflow-hidden rounded-neo-xl bg-black p-1.5 text-neo-cream',
        'shadow-[inset_0_-4px_0_0] shadow-neo-cyan/50',
        'motion-safe:transition-transform motion-safe:duration-150 motion-safe:hover:-translate-y-0.5 active:translate-y-px',
        motion.drop
      )}
    >
      {/* Faint drifting stripes and a shine that sweeps across now and then; the CSS module stops both under reduced motion. */}
      <span data-testid="home-teacher-class-fx" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        <span className={cn(motion.stripes, motion.stripesLight)} />
        <span data-testid="home-teacher-class-shine" className={motion.shine} style={{ animationDelay: '2.2s' }} />
      </span>
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 -rotate-3 items-center justify-center rounded-neo-lg border-2 border-neo-black bg-neo-cyan text-black motion-safe:transition-transform motion-safe:group-hover:rotate-3"
      >
        <GraduationCap className="h-[22px] w-[22px]" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <Link
          href={`/${language}/teacher`}
          data-testid="home-teacher-class-entry"
          onClick={() => trackLandingCtaClick('education_strip', { role: 'teacher', target: 'teacher', placement: 'top' })}
          className={cn(
            'block truncate font-neo-display font-bold leading-tight',
            newest ? 'text-[11px] uppercase tracking-wider text-neo-cyan edu-sky:text-edu-cyan-ink rtl:tracking-normal' : 'text-base',
            'after:absolute after:inset-0 after:rounded-[inherit] after:content-[""]',
            'focus:outline-hidden focus-visible:after:ring-4 focus-visible:after:ring-inset focus-visible:after:ring-neo-cyan'
          )}
        >
          {t('education.nav.myClassroom')}
        </Link>
        {newest ? (
          <p data-testid="home-teacher-class-name" data-gr-no-capture="" className="rr-mask truncate font-neo-display text-base font-bold leading-tight">{newest.name}</p>
        ) : null}
      </div>
      {newest ? (
        // With a trial countdown on a phone, the countdown wins the room; the code is one tap away in the class.
        <span data-gr-no-capture="" className={cn('rr-mask relative z-10 shrink-0', trial && 'max-sm:hidden')}>
          <CopyCode code={newest.join_code} t={t} compact />
        </span>
      ) : null}
      {trial ? <TrialPill trial={trial} t={t} language={language} showOnPhones /> : null}
      <span
        aria-hidden="true"
        data-testid={newest ? 'home-teacher-class-open' : undefined}
        className="flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-neo-lg border-2 border-neo-black bg-neo-lime px-2 font-neo-display text-sm font-bold text-black shadow-[inset_0_-4px_0_0_rgba(0,0,0,0.25)]"
      >
        {newest ? <span className="hidden sm:inline">{t('homeFresh.sections.classrooms.openClassroom')}</span> : null}
        <span className={cn('inline-flex', motion.nudge)}>
          <DirectionalIcon icon={ArrowRight} className="h-5 w-5" />
        </span>
      </span>
    </div>
  );
}

export default TeacherClassEntryCard;
