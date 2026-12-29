'use client';

import { useEffect, useState } from 'react';
import { useLessons } from '@/hooks/useVocabularyLesson';

const GIVE_UP_AFTER_MS = 2500;

/** The teacher's word lists. A slow read must not hold Home back: after a moment it counts as ready with what it has. */
export function useHomeLessons() {
  const { lessons, isLoading } = useLessons();
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    if (!isLoading) return;
    const id = setTimeout(() => setGaveUp(true), GIVE_UP_AFTER_MS);
    return () => clearTimeout(id);
  }, [isLoading]);
  return { lessons, ready: !isLoading || gaveUp };
}
