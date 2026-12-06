'use client';

import { useEffect, useState } from 'react';

/** Without the list the hint still works, from the whole dictionary, so a failed load only logs. */
export function useHintWords(language: string): readonly string[] {
  const [words, setWords] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    fetch(`/api/word-tower/hint-words?lang=${language}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<{ words: string[] }>;
      })
      .then((d) => live && setWords(d.words))
      .catch((err) => console.warn('[word-tower] hint words unavailable', err));
    return () => {
      live = false;
    };
  }, [language]);
  return words;
}
