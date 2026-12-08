import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';

const { fireMock, perf } = vi.hoisted(() => ({
  fireMock: vi.fn(),
  perf: { isLowEnd: false, prefersReducedMotion: false },
}));
vi.mock('@/utils/confettiUtils', () => ({ fireConfetti: fireMock }));
vi.mock('@/hooks/useDevicePerformance', () => ({ useDevicePerformance: () => perf }));

import { InlineConfetti } from '../InlineConfetti';

describe('InlineConfetti', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fireMock.mockReset();
    perf.isLowEnd = false;
    perf.prefersReducedMotion = false;
    window.innerWidth = 1000;
    window.innerHeight = 800;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 400, top: 200, width: 200, height: 100, right: 600, bottom: 300, x: 400, y: 200, toJSON: () => ({}),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('fires one canvas burst from the element centre with the given colours and count', () => {
    render(<InlineConfetti size="sm" colors={['#fff']} particleCount={7} />);
    expect(fireMock).toHaveBeenCalledTimes(1);
    expect(fireMock.mock.calls[0][0]).toMatchObject({
      particleCount: 7,
      colors: ['#fff'],
      origin: { x: 0.5, y: 0.3125 },
    });
  });

  it('calls onComplete after the duration', () => {
    const onComplete = vi.fn();
    render(<InlineConfetti duration={1000} onComplete={onComplete} />);
    expect(onComplete).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('does nothing on low-end or reduced-motion devices', () => {
    perf.prefersReducedMotion = true;
    render(<InlineConfetti />);
    expect(fireMock).not.toHaveBeenCalled();
  });
});
