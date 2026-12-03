import React from 'react';

/** Ink-outlined flame, the fire letter's mark wherever it is named (tips, the scored chip). */
export function FireGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 120" className={className} style={{ width: '0.9em', height: '1.08em', display: 'inline-block', verticalAlign: '-0.15em' }}>
      <path d={FLAME_OUTER} fill="var(--neo-orange)" stroke="#0b0b1a" strokeWidth={8} strokeLinejoin="round" />
      <path d={FLAME_INNER} fill="var(--neo-yellow)" />
    </svg>
  );
}

export const FLAME_OUTER =
  'M50 4 C55 20 64 26 67 13 C80 29 92 48 90 72 C88 98 70 116 50 116 C30 116 12 98 10 72 C8 52 19 34 30 22 C32 34 38 39 43 32 C45 22 47 13 50 4 Z';
export const FLAME_INNER =
  'M50 24 C55 38 62 42 64 32 C73 46 78 62 76 80 C74 100 63 112 50 112 C37 112 26 100 24 82 C23 66 30 54 37 47 C39 56 43 59 46 52 C47 42 48 34 50 24 Z';

export default FireGlyph;
