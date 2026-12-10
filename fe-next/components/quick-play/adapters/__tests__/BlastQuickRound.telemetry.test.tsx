import { render, act } from '@testing-library/react';
import { BlastQuickRound } from '../BlastQuickRound';
import type { QuickRoundConfig } from '../../types';
import { setAbandonPersistSink, __resetAbandonStateForTests } from '@/utils/abandonOnPagehide';

const blast = { current: null as any };
vi.mock('next/dynamic', () => ({ default: () => (props: any) => { blast.current = props; return null; } }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn(), captureBeacon: vi.fn() } }));

const tracked = vi.hoisted(() => ({ start: vi.fn(), end: vi.fn() }));
vi.mock('@/utils/growthTracking', async (orig) => {
  const real = await orig<typeof import('@/utils/growthTracking')>();
  return {
    ...real,
    trackGameStart: (...a: Parameters<typeof real.trackGameStart>) => { tracked.start(...a); real.trackGameStart(...a); },
    trackGameEnd: (...a: Parameters<typeof real.trackGameEnd>) => { tracked.end(...a); real.trackGameEnd(...a); },
  };
});

const config: QuickRoundConfig = {
  mode: 'blast', seed: 's-1', language: 'en', durationSec: 60,
  grid: [['C', 'A'], ['T', 'S']], totalWords: 5, perfectScore: 100,
};

describe('BlastQuickRound telemetry', () => {
  const sink = vi.fn();
  beforeEach(() => {
    tracked.start.mockClear(); tracked.end.mockClear(); sink.mockClear();
    __resetAbandonStateForTests();
    setAbandonPersistSink(sink);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });
  afterEach(() => { setAbandonPersistSink(null); vi.useRealTimers(); });

  it('Given a quick Blast round, When it mounts, Then a game start is tracked like the other quick modes', () => {
    render(<BlastQuickRound config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    expect(tracked.start).toHaveBeenCalledWith('blast', expect.objectContaining({ sp_mode: 'quick-blast' }));
  });

  it('Given a word was found, When the round finishes, Then a completed game is tracked with that word', () => {
    render(<BlastQuickRound config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    act(() => blast.current.onWordWithComboType('cats', null));
    act(() => blast.current.onMPBoardCleared());
    expect(tracked.end).toHaveBeenCalledWith('blast', expect.any(Number), 1, true, expect.any(Number), expect.objectContaining({ subMode: 'quick-blast' }));
  });

  it('Given a word was found, When the player leaves mid-round, Then an abandon is sent with the word count', () => {
    const { unmount } = render(<BlastQuickRound config={config} onDone={vi.fn()} onQuit={vi.fn()} />);
    act(() => blast.current.onWordWithComboType('cats', null));
    vi.setSystemTime(new Date('2026-01-01T00:00:30Z'));
    unmount();
    act(() => { vi.advanceTimersByTime(1); });
    expect(sink).toHaveBeenCalledWith('game_abandoned', expect.objectContaining({ mode: 'blast', words_found: 1, reason: 'spa_navigate' }));
  });
});
