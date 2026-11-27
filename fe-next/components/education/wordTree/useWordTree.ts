'use client';

import { useMemo } from 'react';
import { useWordMemory } from '@/hooks/useWordMemory';
import { wordTree } from '@/lib/education/wordTree/wordTree';

/** The student's tree from the all-lessons word memory; null until it answers (a failed read shows no tree, never a bare seed). */
export function useWordTree(enabled = true) {
  const { data } = useWordMemory(undefined, enabled);
  const tree = useMemo(() => (data ? wordTree(data.words) : null), [data]);
  return { tree, words: data?.words ?? [] };
}
