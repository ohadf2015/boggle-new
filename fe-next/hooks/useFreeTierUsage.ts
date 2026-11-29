'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { FreeTierUsage } from '@/lib/education/pro/approachingFreeTierLimit';
import {
  isFreeTierUsageCacheComplete,
  loadFreeTierUsage,
  usageFromCache,
} from '@/lib/education/pro/freeTierUsageCache';

/**
 * Free-plan class, student, and assignment counts from the same lists Home
 * and class pages already load. A warm cache is returned on the first paint
 * with no network; a cold cache is filled in the background so the caller
 * is not blocked.
 */
export function useFreeTierUsage(
  classroomId: string | null | undefined,
  enabled: boolean,
): { usage?: FreeTierUsage; settled: boolean } {
  const teacherId = useAuth().user?.id ?? null;
  const [usage, setUsage] = useState<FreeTierUsage | undefined>(() =>
    enabled && teacherId ? usageFromCache(teacherId, classroomId) : undefined,
  );
  const [settled, setSettled] = useState(
    () => !enabled || !teacherId || isFreeTierUsageCacheComplete(teacherId, classroomId),
  );

  useEffect(() => {
    if (!enabled || !teacherId) {
      setUsage(undefined);
      setSettled(true);
      return;
    }
    if (isFreeTierUsageCacheComplete(teacherId, classroomId)) {
      setUsage(usageFromCache(teacherId, classroomId));
      setSettled(true);
      return;
    }
    setUsage(usageFromCache(teacherId, classroomId));
    setSettled(false);
    let cancelled = false;
    void loadFreeTierUsage(teacherId, classroomId).then((next) => {
      if (cancelled) return;
      setUsage(next);
      setSettled(true);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, teacherId, classroomId]);

  return { usage, settled };
}
