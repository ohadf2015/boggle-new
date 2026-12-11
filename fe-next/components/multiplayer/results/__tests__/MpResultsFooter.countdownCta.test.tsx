import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MpFinalFooter, MpIntermissionFooter } from '../MpResultsFooter';

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);

describe('the auto-advance countdown lives on the one CTA', () => {
  it('Given the host between rounds with the countdown running, Then the CTA itself shows the countdown and a draining bar', () => {
    const onStart = vi.fn();
    render(
      <MpIntermissionFooter
        isHost isClassroom={false} isReady={false} ready={1} total={3}
        auto={{ active: true, secondsLeft: 6, total: 10, cancel: vi.fn() }}
        onStart={onStart} onReady={vi.fn()} t={t}
      />,
    );
    const cta = screen.getByTestId('mp-primary-cta');
    expect(cta.textContent).toContain('mpUi.results.startNext');
    expect(cta.textContent).toContain('mpUi.results.autoIn:{"seconds":6}');
    const bar = screen.getByTestId('mp-cta-countdown-bar');
    expect(bar.style.transform).toBe('scaleX(0.6)');
    // the stop control sits on the CTA, but is its own button (tapping it never starts the round)
    const stop = screen.getByTestId('mp-auto-ring');
    expect(cta).not.toContainElement(stop);
    expect(stop.parentElement).toContainElement(cta);
    fireEvent.click(cta);
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('Given no countdown, Then the CTA shows the ready count and no bar', () => {
    render(
      <MpIntermissionFooter
        isHost isClassroom={false} isReady={false} ready={1} total={3}
        auto={null} onStart={vi.fn()} onReady={vi.fn()} t={t}
      />,
    );
    expect(screen.getByTestId('mp-primary-cta').textContent).toContain('mpUi.results.readyCount:{"ready":1,"total":3}');
    expect(screen.queryByTestId('mp-cta-countdown-bar')).toBeNull();
    expect(screen.queryByTestId('mp-auto-ring')).toBeNull();
  });

  it('Given the series final, Then REMATCH is the one action in the footer (share moved to Details)', () => {
    render(<MpFinalFooter isHost isReady={false} onRematch={vi.fn()} onLeave={vi.fn()} t={t} />);
    expect(screen.getAllByTestId('mp-primary-cta')).toHaveLength(1);
    expect(screen.queryByTestId('mp-results-share')).toBeNull();
    expect(screen.queryByTestId('mp-results-leave')).toBeNull();
  });
});
