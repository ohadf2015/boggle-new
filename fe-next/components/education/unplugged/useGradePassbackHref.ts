import { useMemo } from 'react';
import type { ClassGapSharePayload } from '@/lib/education/classGapShare';
import {
  buildUnpluggedGradePassbackPath,
  scoreUnpluggedReteach,
} from '@/lib/education/unpluggedReteachGradePassback';

export function useGradePassbackHref(payload: ClassGapSharePayload, finished: boolean, cleared: number): string | null {
  const total = payload.missedWords.length;
  return useMemo(() => {
    if (!finished || total === 0) return null;
    const score = scoreUnpluggedReteach({ cleared, total, completed: true });
    return buildUnpluggedGradePassbackPath({ input: payload, score });
  }, [finished, total, cleared, payload]);
}
