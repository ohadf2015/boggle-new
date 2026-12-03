/**
 * quick_play_board_loaded — fires when a quick-play board actually mounts,
 * from the adapter every mode renders through. The hub's board_fetch events
 * only exist on the handlePlay path; this event is path-agnostic, so the
 * mode_selected → round_completed funnel has a "board on screen" step no
 * matter how the round was started (hub tap, challenge link, seeded link,
 * student quick-play).
 */
import { render } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QuickModeAdapter } from '../adapters/QuickModeAdapter';
import type { QuickRoundConfig } from '../types';

vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
// next/dynamic resolves the real game chunks; a stub keeps the test on the adapter.
vi.mock('next/dynamic', () => ({
  default: () => {
    const Stub = () => <div data-testid="dynamic-game" />;
    return Stub;
  },
}));
vi.mock('../adapters/BlastQuickRound', () => ({
  BlastQuickRound: () => <div data-testid="blast-stub" />,
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ isAdmin: false }),
}));
const noop = vi.fn();
vi.mock('@/contexts/NavigationContext', () => ({
  useRegisterHeaderAudioControl: () => undefined,
  useHideNavigation: () => noop,
}));

import posthog from '@/lib/analytics/lazyPosthog';

function configFor(mode: QuickRoundConfig['mode'], seed = 'test-seed'): QuickRoundConfig {
  return {
    mode,
    seed,
    language: 'en',
    durationSec: 60,
    grid: [
      ['A', 'B', 'C'],
      ['D', 'E', 'F'],
      ['G', 'H', 'I'],
    ],
    totalWords: 10,
    perfectScore: 100,
  };
}

describe('QuickModeAdapter — quick_play_board_loaded', () => {
  const capture = () => vi.mocked(posthog.capture);
  const loadedCalls = () => capture().mock.calls.filter((c) => c[0] === 'quick_play_board_loaded');

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fires once the board mounts, with the round context', () => {
    render(<QuickModeAdapter config={configFor('classic')} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(loadedCalls()).toHaveLength(1);
    expect(loadedCalls()[0][1]).toMatchObject({ mode: 'classic', language: 'en', durationSec: 60 });
  });

  it('does not double-fire for the same round', () => {
    const config = configFor('classic');
    const { rerender } = render(<QuickModeAdapter config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    rerender(<QuickModeAdapter config={{ ...config }} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(loadedCalls()).toHaveLength(1);
  });

  it('a new round (new seed) fires again', () => {
    const { rerender } = render(
      <QuickModeAdapter config={configFor('classic', 'seed-1')} onDone={vi.fn()} onQuit={vi.fn()} />
    );
    rerender(
      <QuickModeAdapter config={configFor('classic', 'seed-2')} onDone={vi.fn()} onQuit={vi.fn()} />
    );
    expect(loadedCalls()).toHaveLength(2);
  });
});
