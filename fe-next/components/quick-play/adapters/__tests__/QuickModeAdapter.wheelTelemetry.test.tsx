/**
 * WordWheelGame stays silent under hideCompetitive, so the quick-play round
 * has to report its own start and finish. Without them a player whose first
 * game is Wheel Rush never counts as having played.
 */
import { act, render, screen } from '@testing-library/react';
import { QuickModeAdapter } from '../QuickModeAdapter';
import type { QuickRoundConfig } from '../../types';

const start = vi.fn();
const end = vi.fn();
vi.mock('@/utils/growthTracking', async (orig) => ({
  ...(await orig<typeof import('@/utils/growthTracking')>()),
  trackGameStart: (...a: unknown[]) => start(...a),
  trackGameEnd: (...a: unknown[]) => end(...a),
}));
vi.mock('@/contexts/NavigationContext', () => ({
  useRegisterHeaderAudioControl: () => undefined,
  useHideNavigation: () => vi.fn(),
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }) }));

let wheel: { onComplete: (r: { wordsFound: string[]; score: number; timeSeconds: number }) => void };
vi.mock('@/components/daily/WordWheelGame', () => ({
  __esModule: true,
  default: (props: typeof wheel) => { wheel = props; return <div data-testid="mock-wheel" />; },
}));
vi.mock('../QuickClassicBoard', () => ({ __esModule: true, default: () => <div data-testid="mock-classic" /> }));

const base = { seed: 's', language: 'en', durationSec: 60, grid: [['A']], words: ['cab'], totalWords: 4, perfectScore: 10 };
const config = (mode: QuickRoundConfig['mode']) => ({ mode, ...base }) as QuickRoundConfig;

describe('QuickModeAdapter wheel telemetry', () => {
  beforeEach(() => { start.mockClear(); end.mockClear(); });

  it('reports one start and one finish for a Wheel Rush round', async () => {
    const onDone = vi.fn();
    render(<QuickModeAdapter config={config('wheel-rush')} onDone={onDone} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-wheel');
    expect(start).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledWith('word-wheel', expect.objectContaining({ subMode: 'quick-wheel', language: 'en' }));

    const result = { wordsFound: ['cab'], score: 5, timeSeconds: 60 };
    act(() => { wheel.onComplete(result); wheel.onComplete(result); });
    expect(end).toHaveBeenCalledTimes(1);
    expect(end).toHaveBeenCalledWith('word-wheel', 5, 1, true, 60, expect.objectContaining({ subMode: 'quick-wheel', isWinner: true }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('leaves the other boards to report themselves', async () => {
    render(<QuickModeAdapter config={config('classic')} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-classic');
    expect(start).not.toHaveBeenCalled();
  });
});
