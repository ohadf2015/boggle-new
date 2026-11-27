'use client';

import { useCallback, useMemo } from 'react';
import { useWordMemory } from '@/hooks/useWordMemory';
import { wordTree } from '@/lib/education/wordTree/wordTree';

/** The student's tree from the all-lessons word memory; null until it answers (a failed read is an error, never a bare seed). */
export function useWordTree(enabled = true) {
  const { data, isError, refetch } = useWordMemory(undefined, enabled);
  const tree = useMemo(() => (data ? wordTree(data.words) : null), [data]);
  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);
  return { tree, words: data?.words ?? [], failed: !data && isError, retry };
}
