'use client';

import { useEffect, useState } from 'react';

/** Sheets open on a tap, so reading the viewport then is safe (no first-paint density hook). */
export function useSheetSide(open: boolean): 'bottom' | 'end' {
  const [side, setSide] = useState<'bottom' | 'end'>('bottom');
  useEffect(() => {
    if (!open || typeof window === 'undefined' || !window.matchMedia) return;
    setSide(window.matchMedia('(min-width: 720px)').matches ? 'end' : 'bottom');
  }, [open]);
  return side;
}
