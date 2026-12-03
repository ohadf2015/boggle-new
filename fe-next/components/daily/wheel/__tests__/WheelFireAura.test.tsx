import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'he', t: (k: string) => k }),
}));

import { WheelFireAura } from '../WheelFireAura';
import WheelDiscLetter from '../WheelDiscLetter';
import { GOLD_BONUS_MULTIPLIER } from '@/utils/dailyChallenge/wordWheelScoring';

const css = readFileSync(join(__dirname, '..', 'wheelFire.module.css'), 'utf8');

describe('Word Wheel fire letter', () => {
  it('Given the fire letter, Then flames burn behind it and flare while it is in the word', () => {
    const { rerender } = render(<WheelFireAura index={2} outerCount={6} lit={false} />);
    expect(screen.getByTestId('wheel-fire-aura').dataset.lit).toBe('false');
    rerender(<WheelFireAura index={2} outerCount={6} lit />);
    expect(screen.getByTestId('wheel-fire-aura').dataset.lit).toBe('true');
  });

  it('Given an accepted word used the fire letter, Then sparks burst from it, once per word', () => {
    const { rerender, container } = render(<WheelFireAura index={0} outerCount={6} lit={false} burstKey={null} />);
    expect(screen.queryByTestId('wheel-fire-burst')).toBeNull();
    rerender(<WheelFireAura index={0} outerCount={6} lit={false} burstKey={7} />);
    expect(screen.getByTestId('wheel-fire-burst')).toBeTruthy();
    expect(container.querySelectorAll('[data-testid="wheel-fire-burst"] > span').length).toBeGreaterThan(4);
  });

  it('Given reduced motion, Then the flames hold still: no embers and no burst', () => {
    render(<WheelFireAura index={0} outerCount={6} lit={false} burstKey={3} reducedMotion />);
    expect(screen.getByTestId('wheel-fire-aura').dataset.still).toBe('true');
    expect(screen.queryByTestId('wheel-fire-burst')).toBeNull();
    expect(css).toMatch(/prefers-reduced-motion/);
  });

  it('Then the fire moves with transform and opacity only (no repaint every frame on a phone)', () => {
    const frames = [...css.matchAll(/@keyframes\s+\w+\s*\{((?:[^{}]*\{[^}]*\})*)\s*\}/g)].map((m) => m[1]);
    expect(frames.length).toBeGreaterThan(3);
    for (const body of frames) {
      const props = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
      for (const p of props) expect(['transform', 'opacity']).toContain(p);
    }
  });

  it('Given the fire letter tile, Then it carries its bonus tag, in the word or not', () => {
    const { rerender } = render(<WheelDiscLetter letter="פ" index={1} isUsed={false} onPress={vi.fn()} gold />);
    expect(screen.getByTestId('wheel-fire-badge').textContent).toBe(`×${GOLD_BONUS_MULTIPLIER}`);
    rerender(<WheelDiscLetter letter="פ" index={1} isUsed onPress={vi.fn()} gold />);
    expect(screen.getByTestId('wheel-fire-badge')).toBeTruthy();
    rerender(<WheelDiscLetter letter="פ" index={1} isUsed={false} onPress={vi.fn()} />);
    expect(screen.queryByTestId('wheel-fire-badge')).toBeNull();
  });
});
