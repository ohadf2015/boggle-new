'use client';

import { useMediaQuery } from '@/hooks/useMediaQuery';


let lastTypedSubmitAt = Number.NEGATIVE_INFINITY;

export function noteTypedSubmit(): void {
  lastTypedSubmitAt = Date.now();
}

/** A mouse-and-keyboard computer: fine pointer and no touch screen anywhere. */
export function useTypingDesktop(): boolean {
  const fine = useMediaQuery('(pointer: fine)');
  const touch = useMediaQuery('(any-pointer: coarse)');
  return fine && !touch;
}
