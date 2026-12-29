'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { EduMascot } from '@/components/education/EduMascot';
import { NB_BLOCK, NB_PANEL, NB_PRIMARY } from '../nb/nbStyles';

const STEPS = ['createClass', 'shareCode', 'tryDemo'] as const;

export interface HomeOnboardingCardProps {
  /** Where the first step, creating a class, starts. */
  href: string;
  onStart?: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** A quiet action under the button. */
  secondary?: ReactNode;
}

/** Stands in for the class desk until the first class exists: the three first-run steps, with "create a class" ready to press. */
export function HomeOnboardingCard({ href, onStart, t, secondary }: HomeOnboardingCardProps) {
  return (
    <section
      data-testid="home-onboarding"
      aria-labelledby="home-onboarding-title"
      className={cn(NB_PANEL, NB_BLOCK.purple, 'relative overflow-hidden p-4 sm:grid sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center sm:gap-6 sm:p-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:p-8')}
    >
      <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <EduMascot moment="firstClass" size={72} className="size-14 shrink-0 drop-shadow-[3px_3px_0_rgb(var(--neo-black))] sm:hidden" />
          <div className="min-w-0">
            <h2 id="home-onboarding-title" className="font-neo-display text-2xl font-black leading-tight text-edu-ink sm:text-4xl lg:text-5xl">
              {t('eduShell.onboarding.title')}
            </h2>
            <p className="mt-1 font-neo-body text-sm font-bold text-edu-ink/85">
              {t('eduShell.onboarding.progress', { done: 0, total: STEPS.length })}
            </p>
          </div>
        </div>

        <ol className="flex flex-wrap gap-1.5 sm:gap-2">
          {STEPS.map((step, i) => {
            const current = i === 0;
            return (
              <li
                key={step}
                data-testid={`home-onboarding-step-${step}`}
                data-status={current ? 'current' : 'todo'}
                aria-current={current ? 'step' : undefined}
                className={cn(
                  'flex min-h-9 items-center gap-2 rounded-neo-pill border-2 py-0.5 pe-3 ps-1 sm:min-h-[44px]',
                  current ? 'border-[3px] border-neo-black bg-neo-yellow text-neo-black shadow-hard-lg' : 'border-edu-line bg-edu-surface text-edu-ink',
                )}
              >
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border-[2px] border-neo-black font-neo-display text-xs font-black bg-neo-cream text-neo-black">
                  {i + 1}
                </span>
                <span className="font-neo-body text-sm font-black">{t(`eduShell.onboarding.steps.${step}.title`)}</span>
              </li>
            );
          })}
        </ol>

        <p className="font-neo-body text-sm font-semibold text-edu-ink/90 sm:text-base">{t('eduShell.onboarding.steps.createClass.body')}</p>

        <Link href={href} data-testid="home-onboarding-cta" onClick={onStart} className={cn(NB_PRIMARY, 'min-h-[56px] w-full px-3 text-xl sm:min-h-[60px] sm:w-auto sm:self-start sm:px-8 sm:text-2xl')}>
          {t('eduShell.onboarding.steps.createClass.cta')}
        </Link>
        {secondary}
      </div>
      <EduMascot moment="firstClass" size={288} className="mx-auto hidden size-52 drop-shadow-[5px_5px_0_rgb(var(--neo-black))] sm:block lg:size-72" />
    </section>
  );
}

export default HomeOnboardingCard;
