// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';

vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _f, priority: _p, unoptimized: _u, ...p }: Record<string, unknown>) => React.createElement('img', p as never),
}));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => false }));

import { AcademyAmbient } from '../AcademyAmbient';

/** Seconds of one animation declaration, e.g. "academy-fall 3.2s linear infinite" -> 3.2 */
const seconds = (animation: string) => Number(/([\d.]+)s/.exec(animation)![1]);

describe('<AcademyAmbient> waterfalls read calm, not frantic', () => {
  it.each(['portrait', 'landscape'] as const)('falling light takes at least 2.8s per pass (%s)', (layout) => {
    render(<AcademyAmbient layout={layout} reducedMotion={false} />);
    const falls = screen.getAllByTestId('academy-fall');
    expect(falls.length).toBeGreaterThan(0);
    for (const fall of falls) {
      const streak = fall.firstElementChild as HTMLElement;
      expect(seconds(streak.style.animation)).toBeGreaterThanOrEqual(2.8);
      // the slow breathing of the whole fall is slower than a heartbeat too
      expect(seconds(fall.style.animation)).toBeGreaterThanOrEqual(4);
    }
  });

  it('draws no waterfall at all under reduced motion', () => {
    render(<AcademyAmbient layout="portrait" reducedMotion />);
    expect(screen.queryAllByTestId('academy-fall')).toHaveLength(0);
  });
});
