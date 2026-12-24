'use client';

import Link from 'next/link';
import { m } from 'framer-motion';
import { BellRing, CreditCard, Loader2, School, Undo2 } from 'lucide-react';
import { EDU_MOTION, useReducedMotionSafe } from '@/components/education/motion';
import { NB_LINK, NB_PRIMARY } from '@/components/teacher/nb/nbStyles';
import { TrialTimeline } from '@/components/teacher/pro/TrialTimeline';
import type { TeacherTeaserCopy } from '@/lib/education/pro/teacherTeaserCopy';
import { cn } from '@/lib/utils';

/**
 * The card step: what is charged, when, and how to stop it, all readable before the button.
 * The terms are plain text from the first frame; only the timeline and the lines around them move.
 */
export function TeaserTrialPanel({ copy, language, lapsed, blockedInApp, notInAppText, pending, onStart }: {
  copy: TeacherTeaserCopy;
  language: string;
  /** Free days already used: the checkout charges today. */
  lapsed: boolean;
  blockedInApp: boolean;
  notInAppText: string;
  pending: boolean;
  onStart: () => void;
}) {
  const still = useReducedMotionSafe();
  const terms = [
    { icon: CreditCard, tone: 'bg-neo-cyan', text: copy.card },
    { icon: BellRing, tone: 'bg-neo-yellow', text: copy.remindLine },
    { icon: Undo2, tone: 'bg-neo-lime', text: copy.cancelLine },
  ];
  return (
    <section data-testid="teaser-trial-panel" data-lapsed={lapsed} className="edu-card min-w-0 overflow-hidden">
      <div className="border-b-[3px] border-edu-line bg-neo-yellow px-4 py-4 text-neo-black sm:px-5">
        <h2 className="text-balance font-neo-display text-xl font-black leading-tight">{lapsed ? copy.lapsedPanelTitle : copy.panelTitle}</h2>
        <p data-testid="teaser-price" className="mt-2 font-neo-display text-4xl font-black leading-none sm:text-5xl">{lapsed ? copy.paidToday : copy.today}</p>
        {lapsed ? null : <p data-testid="teaser-then" className="mt-2 font-neo-body text-base font-black">{copy.then}</p>}
      </div>
      <div className="p-4 sm:p-5">
        {lapsed ? (
          <p className="font-neo-body text-base font-bold text-edu-ink">{copy.paidLine}</p>
        ) : (
          <>
            <TrialTimeline />
            <ul className="mt-4 space-y-2.5">
              {terms.map(({ icon: Icon, tone, text }, i) => (
                <li key={i} className="flex items-center gap-3">
                  <m.span
                    aria-hidden="true"
                    className={cn('grid size-9 shrink-0 place-items-center rounded-neo border-2 border-neo-black text-neo-black', tone)}
                    initial={still ? false : { rotate: -28, scale: 0.5 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ ...EDU_MOTION.spring.pop, delay: 0.9 + i * 0.12 }}
                  >
                    <Icon className="size-5" strokeWidth={2.5} />
                  </m.span>
                  <span className="min-w-0 font-neo-body text-sm font-bold leading-snug text-edu-ink">{text}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {blockedInApp ? (
          <p role="note" data-testid="teaser-not-in-app" className="mt-4 rounded-neo border-2 border-edu-line bg-edu-tile p-3 text-center font-neo-body text-sm font-black text-neo-black">{notInAppText}</p>
        ) : (
          <>
            <TeaserCta copy={copy} lapsed={lapsed} pending={pending} onStart={onStart} testId="teaser-cta" className="mt-5 w-full" />
            <div className="mt-2 flex flex-wrap justify-center gap-x-3">
              <Link href={`/${language}/teacher/upgrade?plan=school`} className={NB_LINK}>
                <School aria-hidden="true" className="size-4" /> {copy.school}
              </Link>
              <Link href={`/${language}/teacher/upgrade`} className={NB_LINK}>{copy.plans}</Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function TeaserCta({ copy, lapsed, pending, onStart, testId, className }: {
  copy: TeacherTeaserCopy;
  lapsed: boolean;
  pending: boolean;
  onStart: () => void;
  testId: string;
  className?: string;
}) {
  return (
    <button type="button" data-testid={testId} onClick={onStart} disabled={pending} aria-busy={pending || undefined} className={cn(NB_PRIMARY, 'disabled:cursor-wait', className)}>
      {pending ? <Loader2 aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> : null}
      {lapsed ? copy.paidCta : copy.cta}
    </button>
  );
}
