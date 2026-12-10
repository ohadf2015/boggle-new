import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render } from '@testing-library/react';
import type { RoundEnd } from '../useArcadeRound';

const fx = vi.hoisted(() => ({ ended: vi.fn(), record: vi.fn(), finish: vi.fn(), props: {} as { onOver?: (e: RoundEnd) => void; onEnd?: (e: RoundEnd) => void } }));
vi.mock('next/dynamic', () => ({
  default: () => (p: typeof fx.props) => {
    fx.props = p;
    return null;
  },
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));
vi.mock('@/hooks/useExperiment', () => ({ useExperiment: () => ({ variant: 'control', trackExposure: vi.fn() }) }));
vi.mock('../ArcadeShell', () => ({ default: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('../ArcadeResults', () => ({ default: () => null }));
vi.mock('../arcadeTelemetry', () => ({ trackRoundEnded: fx.ended, trackRoundBegun: vi.fn(), trackAgain: vi.fn() }));
vi.mock('../useArcadeRound', () => ({
  useArcadeRound: () => ({ state: { phase: 'playing', seed: 1, key: 1 }, start: vi.fn(), finish: fx.finish, record: fx.record }),
}));

import ArcadeGameHost from '../ArcadeGameHost';

beforeEach(() => {
  fx.ended.mockReset();
  fx.record.mockReset();
  fx.finish.mockReset();
});

describe('ArcadeGameHost pass-and-play ending', () => {
  it('Given the podium appears, then the round counts as ended at once, and closing the podium does not count it again', () => {
    render(<ArcadeGameHost holiday="hanukkah" game="latke" onExit={vi.fn()} />);
    const end: RoundEnd = { score: 300, players: 2, championScore: 500, champion: 'B' };
    act(() => fx.props.onOver!(end));
    expect(fx.record).toHaveBeenCalledWith(end);
    expect(fx.ended).toHaveBeenCalledTimes(1);
    expect(fx.ended).toHaveBeenCalledWith('latke', expect.objectContaining({ players: 2, score: 300 }));
    act(() => fx.props.onEnd!(end));
    expect(fx.ended).toHaveBeenCalledTimes(1);
    expect(fx.finish).toHaveBeenCalledWith(end);
  });

  it('Given a solo round ends, then it counts as ended once', () => {
    render(<ArcadeGameHost holiday="hanukkah" game="spin" onExit={vi.fn()} />);
    act(() => fx.props.onEnd!({ score: 90 }));
    expect(fx.ended).toHaveBeenCalledTimes(1);
    expect(fx.finish).toHaveBeenCalled();
  });
});
