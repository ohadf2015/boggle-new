import { cn } from '@/lib/utils';
import { SKELETON } from './homeStyles';
import { HOME_FIRST_FRAME, HOME_GRID_BASE, HOME_MAIN_COLUMN } from './homeLayout';

// The loaded desk's card surface (HomeHero uses the same class), so placeholders carry its border and shadow.
const EDU_CARD = 'edu-card';

/** The class desk card: name and facts, the code, Start and its side actions. Home and the class page lay it out alike. */
export function HomeHeroSkeleton({ testId = 'home-skeleton-hero' }: { testId?: string }) {
  return (
    <div data-testid={testId} className={cn(EDU_CARD, 'flex flex-col gap-4 p-4 sm:gap-5 sm:p-5 lg:p-6')}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="flex min-w-0 flex-col gap-2">
          <span className={cn(SKELETON, 'h-14 w-44 sm:h-16 sm:w-56')} />
          <span className={cn(SKELETON, 'h-6 w-64 max-w-full')} />
        </div>
        <div className="flex shrink-0 items-start gap-4">
          <span className={cn(SKELETON, 'h-[5.5rem] w-full max-w-[19rem] lg:w-[19rem]')} />
          <span className={cn(SKELETON, 'size-24 shrink-0 rounded-full max-lg:hidden xl:size-28')} />
        </div>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <span className={cn(SKELETON, 'h-[84px] w-full lg:flex-[1.25]')} />
        <div className="flex flex-wrap gap-3 lg:grid lg:flex-[2] lg:grid-cols-2">
          <span className={cn(SKELETON, 'h-14 grow basis-56 sm:h-[72px]')} />
          <span className={cn(SKELETON, 'h-14 grow basis-56 sm:h-[72px]')} />
        </div>
      </div>
    </div>
  );
}

/**
 * The shape of the Home desk while classes, stats and onboarding flags resolve: the greeting, the hero card (class
 * name and facts, code, Start and its two side actions), the results strip, the roster, the week challenge and the
 * week numbers, at the heights the loaded blocks have. It is the same block the route fallback shows and it is
 * not stretched to fill the screen, so the real desk lands on top of its own placeholders instead of replacing one
 * oversized card. Rows use flex and grid only, so the Hebrew layout mirrors on its own.
 */
export function HomeSkeleton() {
    return (
      <div data-testid="home-skeleton" aria-hidden="true" className="flex min-w-0 flex-col gap-3 sm:gap-4">
        <div data-testid="home-skeleton-greeting" className="flex items-center gap-3">
          <span className={cn(SKELETON, 'h-9 w-56 sm:h-11')} />
        </div>

        <HomeHeroSkeleton />

        <span data-testid="home-skeleton-results" className={cn(SKELETON, 'h-16 w-full')} />

        <div data-testid="home-skeleton-roster" className={cn(EDU_CARD, 'flex flex-col gap-3 p-3 sm:p-4')}>
          <div className="flex items-center justify-between gap-3">
            <span className={cn(SKELETON, 'h-9 w-28')} />
            <span className={cn(SKELETON, 'h-9 w-48')} />
          </div>
          {[0, 1].map((i) => (
            <span key={i} className={cn(SKELETON, 'h-12 w-full')} />
          ))}
        </div>

        <div data-testid="home-skeleton-week" className={cn(EDU_CARD, 'flex flex-col gap-3 p-4 sm:p-5')}>
          <span className={cn(SKELETON, 'h-6 w-52')} />
          <span className={cn(SKELETON, 'h-4 w-full max-w-md')} />
          <span className={cn(SKELETON, 'h-12 w-full max-w-xs')} />
        </div>
      </div>
    );
}

/** The whole Home page body while its route or access check resolves: the same grid as the page. */
export function HomeSkeletonPage() {
    return (
      <div data-testid="home-skeleton-page" className={HOME_GRID_BASE}>
        <div className={cn(HOME_MAIN_COLUMN, HOME_FIRST_FRAME)}>
          <HomeSkeleton />
        </div>
      </div>
    );
}
