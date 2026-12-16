'use client';

/**
 * Mounted on every locale page (heavy game paths included, where SiteExtras is
 * skipped). Decides on the landing page whether this visit came from Google
 * Classroom onto the game side; only then is the sheet's chunk fetched.
 */
import { useEffect, useState } from 'react';
import nextDynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { browserStores, resolveClassroomArrival } from '@/lib/education/classroomArrival';
import { surfaceOf } from '@/lib/navigation/eduSections';

const ClassroomArrivalSheet = nextDynamic(() => import('./ClassroomArrivalSheet'), {
  ssr: false,
  loading: () => null,
});

export default function ClassroomArrivalGate() {
  const pathname = usePathname();
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    setArrived(
      resolveClassroomArrival({
        referrer: document.referrer,
        search: window.location.search,
        pathname: window.location.pathname,
        session: browserStores().session,
      }),
    );
  }, []);

  if (!arrived || surfaceOf(pathname) !== 'game') return null;
  return <ClassroomArrivalSheet />;
}
