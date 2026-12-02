import { PageLoader } from '@/components/ui/PageLoader';

/**
 * The one loading frame of the student route: the route boundary, the auth wait and the hub's own
 * data wait all draw THIS, so the mascot never moves and no chrome the hub does not have flashes in
 * between (the hub owns the whole viewport; a shell header and tab bar here were a different screen).
 */
export function StudentRouteLoader() {
  return (
    <div data-testid="student-route-loading" aria-busy="true" className="flex h-dvh w-full flex-1 items-center justify-center">
      <PageLoader size="lg" priority={false} />
    </div>
  );
}
