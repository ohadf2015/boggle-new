'use client';

import type { ReactNode, Ref } from 'react';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { cn } from '@/lib/utils';
import { AmbientBackdrop } from '@/components/motion/AmbientBackdrop';
import { HIDE_ON_SKY } from '@/components/education/shell/ArcadeBackdrop';
import { HqLoadError } from '../hq/HqLoadError';
import { HomeSkeleton } from './HomeSkeleton';
import { HOME_FIRST_FRAME, HOME_GREETING_ROW, HOME_GRID_BASE, HOME_MAIN_COLUMN } from './homeLayout';
import { HomeGreeting } from './HomeGreeting';
import { HomeSupplyLinks } from './HomeSupplyLinks';
import { TeacherSessionFeedback } from './TeacherSessionFeedback';

type T = (key: string, params?: Record<string, string | number>) => string;

export interface TeacherHomeViewProps {
  t: T;
  isRTL: boolean;
  revealRef?: Ref<HTMLDivElement>;
  /** Shown as its own line only without a class desk; the desk carries it otherwise. */
  greeting: string;
  ready: boolean;
  error: boolean;
  onRetry: () => void;
  hasClasses: boolean;
  onboarding: ReactNode;
  desk: ReactNode;
  sessions: ReactNode | null;
  accountBanner: ReactNode | null;
  /** Billing trouble (declined renewal): before the desk, never below the fold. */
  alert?: ReactNode | null;
  proCard: ReactNode | null;
  /** Below the ready-made games: per-class seat counts and other things a teacher checks now and then. */
  footer?: ReactNode;
  /** Affiliate supply links: the live Home, once the class has students. */
  supplies?: boolean;
  /** "How did your recent class go?": the live Home only; it gates itself. */
  feedback?: boolean;
  welcome?: ReactNode;
  children?: ReactNode;
}

export function TeacherHomeView({
  t, isRTL, revealRef, greeting, ready, error, onRetry, hasClasses, onboarding, desk,
  sessions, accountBanner, alert = null, proCard, footer, supplies = false, feedback = false, welcome, children,
}: TeacherHomeViewProps) {
  const deskShown = ready && !error && hasClasses;
  return (
    <EducationShell
      className={cn(isRTL && 'rtl')}
      scrollRegionLabel={t('eduShell.home.regionLabel')}
      contentClassName="relative isolate"
    >
      <AmbientBackdrop theme="teacher" density="calm" className={HIDE_ON_SKY} />
      {welcome}

      <div ref={revealRef} data-testid="teacher-home" className={HOME_GRID_BASE}>
        <div data-testid="home-first-frame" className={cn(HOME_MAIN_COLUMN, (deskShown || !ready) && HOME_FIRST_FRAME)}>
          {ready && !deskShown ? (
            <div data-tm className={HOME_GREETING_ROW}><HomeGreeting greeting={greeting} /></div>
          ) : null}

          {ready && alert ? <div data-testid="home-alert" className="min-w-0 [&>aside]:mt-1">{alert}</div> : null}

          {!ready ? <HomeSkeleton /> : error ? <HqLoadError onRetry={onRetry} /> : hasClasses ? desk : onboarding}

          {deskShown && proCard ? <div data-tm className="min-w-0">{proCard}</div> : null}
          {deskShown && feedback ? <TeacherSessionFeedback /> : null}
        </div>

        {sessions}
        {deskShown && accountBanner ? <div data-testid="home-account-banner" className="min-w-0">{accountBanner}</div> : null}
        {deskShown && footer ? <div data-testid="home-footer" className="min-w-0">{footer}</div> : null}
        {deskShown && supplies ? <HomeSupplyLinks /> : null}
      </div>

      {children}
    </EducationShell>
  );
}
