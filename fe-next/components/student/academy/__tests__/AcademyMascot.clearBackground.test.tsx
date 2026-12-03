// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => false }));
vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _f, priority: _p, unoptimized: _u, ...p }: Record<string, unknown>) => React.createElement('img', p as never),
}));

import { AcademyMascot } from '../AcademyMascot';
import { academyMascotMood } from '../academyMascotMood';
import type { NextActionKind } from '../academyIslands';

const KINDS: NextActionKind[] = ['live', 'boss', 'review', 'join-class', 'workshop', 'solo', 'waiting', 'next'];

describe('Lexi on the map has no background box', () => {
  it.each(KINDS)('%s mood draws a cut-out Lexi (transparent), never a dark/white square', (kind) => {
    const mood = academyMascotMood({ kind, streakAtRisk: false, streak: 0, reviewCount: 3 });
    render(<AcademyMascot mood={mood} reducedMotion />);
    const art = screen.getByTestId('academy-mascot-art');
    expect(art.getAttribute('src')).toMatch(/(-calm|\/event\/party)\.webp$/);
    expect(art.closest('[data-mascot-bg]')).toBeNull();
  });

  it('the streak-risk mood is cut out too', () => {
    const mood = academyMascotMood({ kind: 'next', streakAtRisk: true, streak: 4, reviewCount: 0 });
    render(<AcademyMascot mood={mood} reducedMotion />);
    expect(screen.getByTestId('academy-mascot-art').getAttribute('src')).toMatch(/(-calm|\/event\/party)\.webp$/);
  });
});
