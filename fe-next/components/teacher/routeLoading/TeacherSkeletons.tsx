'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { CLASS_GRID_QUERIES, classesPerView } from '@/components/teacher/hq/classPaging';
import { GAME_CARD, SKELETON } from '@/components/teacher/home/homeStyles';
import { HomeHeroSkeleton } from '@/components/teacher/home/HomeSkeleton';
import { HeadingMascot } from '@/components/teacher/HeadingMascot';
import { ClassroomWeekSection } from '@/components/teacher/digest/ClassroomWeekSection';
import { ReportsReteachLoading } from '@/components/teacher/reports/ReteachLoading';

/**
 * Loading bodies for the teacher tabs. Each mirrors the markup it stands in for (same wrappers, columns, gaps and
 * card heights) and is used BOTH by the route fallback and by the page's own in-flight state, so a teacher sees one
 * placeholder that the real content replaces in place, instead of a loader, a different skeleton and then the page.
 */

const noop = () => undefined;

/** Columns the live Classes grid uses before any class has loaded: never fewer than two, like `classesPerView`. */
export function useClassGridColumns(): number {
  const sm = useMediaQuery(CLASS_GRID_QUERIES.sm);
  const lg = useMediaQuery(CLASS_GRID_QUERIES.lg);
  const short = useMediaQuery(CLASS_GRID_QUERIES.short);
  return classesPerView({ sm, lg, short }, 0);
}

/** Same `<ul>` and gap as ClassroomManager's grid, one placeholder per column. */
export function ClassGridSkeleton({ columns }: { columns: number }) {
  return (
    <ul
      data-testid="class-grid-skeleton"
      aria-hidden="true"
      className="grid gap-4"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: columns }, (_, i) => (
        <li key={i} className="flex">
          <div className={cn(GAME_CARD, 'flex h-[16.5rem] w-full flex-col overflow-hidden')}>
            <span className="h-14 shrink-0 bg-edu-ink/10" />
            <div className="flex flex-1 flex-col gap-3 p-3.5">
              <span className={cn(SKELETON, 'h-4 w-1/2')} />
              <span className={cn(SKELETON, 'h-16 w-full')} />
              <span className={cn(SKELETON, 'mt-auto h-14 w-full')} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Top row of ClassroomManager: the page title and its one action. */
export function ClassesTopRowSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2" aria-hidden="true">
      <span className={cn(SKELETON, 'h-[2.35rem] w-44 sm:h-[3.75rem] sm:w-72 [@media(orientation:landscape)_and_(max-height:500px)]:h-7')} />
      <span className={cn(SKELETON, 'h-10 w-28')} />
    </div>
  );
}

export function ClassesSkeleton() {
  const columns = useClassGridColumns();
  return (
    <main data-testid="classes-skeleton" className="relative mx-auto max-w-6xl">
      <div className="space-y-3 sm:space-y-4 [@media(orientation:landscape)_and_(max-height:500px)]:space-y-1.5">
        <ClassesTopRowSkeleton />
        <ClassGridSkeleton columns={columns} />
      </div>
    </main>
  );
}

/**
 * My lists, as LessonBuilder lays it out: the title and its one action share a row, then 224px list cards in
 * 1 / 2 / 3 columns by container width. LessonBuilder passes its own heading when it holds the loading state, so
 * the title never swaps for a placeholder; the route fallback has no heading yet and draws a block of its height.
 */
export function ListGridSkeleton({ heading }: { heading?: ReactNode }) {
  return (
    <div data-testid="my-lists-skeleton" className="space-y-3">
      <div data-testid="my-lists-skeleton-toprow" className="flex flex-wrap items-center justify-between gap-3">
        {heading ?? <span aria-hidden="true" className={cn(SKELETON, 'h-10 w-44 sm:h-12 sm:w-56')} />}
        <span aria-hidden="true" className={cn(SKELETON, 'h-11 w-32')} />
      </div>
      <div aria-hidden="true" className="@container">
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn(SKELETON, 'h-56 rounded-neo-lg', i === 2 && 'hidden @5xl:block')} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** The Library before its lists load: the title row and the lists. The Discover bar joins only once they have their height. */
export function LibrarySkeleton() {
  return (
    <main data-testid="library-skeleton" className="mx-auto max-w-6xl">
      <div className="space-y-6">
        <ListGridSkeleton />
      </div>
    </main>
  );
}

/** The class picker's loading cards: the picker's own grid (gap-4, two columns) with cards as tall as its `min-h-32` cards. */
export function ReportsPickerSkeleton({ testId = 'reports-skeleton-picker' }: { testId?: string }) {
  return (
    <div data-testid={testId} aria-hidden="true" className="grid gap-4 sm:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-32 rounded-neo-xl bg-edu-ink/10 motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

/**
 * Reports landing while it waits (route fallback, access check, class list), the same blocks the page holds once
 * it has loaded: the title with its mascot, the week panel in its `mb-6` slot, the reteach panel, the picker
 * heading and the picker's cards. Every wait on this route renders this one block, so nothing is replaced by a
 * differently shaped placeholder on the way to the page.
 */
export function ReportsSkeleton() {
  const { t } = useLanguage();
  return (
    <div data-testid="reports-skeleton" className="mx-auto w-full max-w-5xl scroll-mt-4">
      <div className="-mx-2 overflow-x-clip px-2 pb-1">
        <div className="mb-5 flex items-center justify-between gap-4">
          <span data-testid="reports-skeleton-title" aria-hidden="true" className={cn(SKELETON, 'h-9 w-48 sm:h-[3.75rem] sm:w-80')} />
          <HeadingMascot moment="success" testId="reports-skeleton-mascot" />
        </div>
        <div className="mb-6">
          <ClassroomWeekSection classroomName="" digest={null} status="loading" showNudge={false} hostHref="" onRetry={noop} t={t} />
        </div>
        <ReportsReteachLoading />
        <span aria-hidden="true" className={cn(SKELETON, 'mb-3 block h-6 w-40')} />
        <ReportsPickerSkeleton />
      </div>
    </div>
  );
}

/**
 * One class page, as ClassPageView lays it out: the back link, the same desk card as Home, the assign card, the
 * roster strip, then last game and word lists side by side and the quiet delete row.
 */
export function ClassPageSkeleton() {
  return (
    <div data-testid="class-page-skeleton" aria-hidden="true" className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 lg:gap-5">
      <span data-testid="class-skeleton-back" className={cn(SKELETON, 'h-6 w-40 self-start')} />
      <HomeHeroSkeleton testId="class-skeleton-hero" />
      <span className={cn(SKELETON, 'h-24 w-full')} />
      <span data-testid="class-skeleton-roster" className={cn(SKELETON, 'h-16 w-full')} />
      <div data-testid="class-skeleton-lists" className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start">
        <span className={cn(SKELETON, 'h-44 w-full')} />
        <span className={cn(SKELETON, 'h-44 w-full')} />
      </div>
    </div>
  );
}

/** Any other teacher screen (a class, set-up, profile): keeps the chrome with a plain title and two panels. */
export function GenericTeacherSkeleton() {
  return (
    <div data-testid="teacher-generic-skeleton" aria-hidden="true" className="mx-auto flex max-w-6xl flex-col gap-4 p-4 sm:p-6 lg:p-8">
      <span className={cn(SKELETON, 'h-8 w-48 sm:h-9')} />
      <span className={cn(SKELETON, 'h-40 w-full')} />
      <span className={cn(SKELETON, 'h-40 w-full')} />
    </div>
  );
}
