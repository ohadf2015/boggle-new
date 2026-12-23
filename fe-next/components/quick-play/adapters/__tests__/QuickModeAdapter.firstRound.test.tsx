/**
 * The 60–120s clock is what emits round_completed. First-timers leave before
 * it. A hinted uncoached round must hand every mode a 30s clock and a visible
 * word. A coached round keeps the duration the coach board already owns.
 */
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRoundHint } from '@/components/game/roundHint';
import { QuickModeAdapter } from '../QuickModeAdapter';
import type { QuickRoundConfig } from '../../types';

vi.mock('@/components/daily/survival/howto/huntLessonGate', () => ({ claimHuntLesson: () => true }));
vi.mock('@/contexts/NavigationContext', () => ({
  useRegisterHeaderAudioControl: () => undefined,
  useHideNavigation: () => vi.fn(),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.word ? `${k}:${p.word}` : k), dir: 'ltr' }),
}));

const classicProps: Record<string, unknown>[] = [];
const huntProps: Record<string, unknown>[] = [];
const wheelProps: Record<string, unknown>[] = [];
const blastProps: Record<string, unknown>[] = [];

vi.mock('../QuickClassicBoard', () => ({
  __esModule: true,
  default: (props: { config: QuickRoundConfig }) => {
    classicProps.push(props as unknown as Record<string, unknown>);
    return <div data-testid="mock-classic" data-duration={String(props.config.durationSec)} />;
  },
}));
vi.mock('@/components/daily/DailyWordHuntSurvival', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    huntProps.push(props);
    return <div data-testid="mock-hunt" />;
  },
}));
vi.mock('@/components/daily/WordWheelGame', () => ({
  __esModule: true,
  default: function WheelMock(props: Record<string, unknown>) {
    wheelProps.push(props);
    return <div data-testid="mock-wheel">{useRoundHint()}</div>;
  },
}));
vi.mock('../BlastQuickRound', () => ({
  BlastQuickRound: (props: { config: QuickRoundConfig }) => {
    blastProps.push(props as unknown as Record<string, unknown>);
    return <div data-testid="mock-blast" />;
  },
}));

const base = {
  seed: 's',
  language: 'en',
  durationSec: 60,
  grid: [['A']],
  totalWords: 4,
  perfectScore: 10,
  ghosts: [{ username: 'Ada', score: 6 }],
} as const;

function config(mode: QuickRoundConfig['mode'], extra: Partial<QuickRoundConfig> = {}): QuickRoundConfig {
  return { mode, ...base, ...extra } as QuickRoundConfig;
}

describe('QuickModeAdapter — uncoached first round can finish', () => {
  beforeEach(() => {
    classicProps.length = 0;
    huntProps.length = 0;
    wheelProps.length = 0;
    blastProps.length = 0;
  });

  it('gives classic a 30s clock and no rivals', async () => {
    render(<QuickModeAdapter config={config('classic', { hintWord: 'cat' })} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-classic');
    expect((classicProps[0].config as QuickRoundConfig).durationSec).toBe(30);
    expect((classicProps[0].config as QuickRoundConfig).ghosts).toEqual([]);
  });

  it('gives wheel a 30s clock and names the word', async () => {
    render(<QuickModeAdapter config={config('wheel-rush', { hintWord: 'cab', words: ['cab'] })} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-wheel');
    expect(wheelProps[0].duration).toBe(30);
    expect(screen.getByTestId('mock-wheel')).toHaveTextContent('CAB');
  });

  it('gives blast a 30s clock', async () => {
    render(<QuickModeAdapter config={config('blast', { hintWord: 'wet' })} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-blast');
    expect((blastProps[0].config as QuickRoundConfig).durationSec).toBe(30);
  });

  it('skips the blocking hunt lesson and shortens that clock', async () => {
    render(<QuickModeAdapter config={config('word-hunt', { hintWord: 'wet', targetWord: 'quiz', durationSec: 120 })} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-hunt');
    expect(huntProps[0].timeLimitSec).toBe(30);
  });

  it('does not shorten a coached round', async () => {
    render(<QuickModeAdapter config={config('classic', { coach: true, hintWord: 'cat' })} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-classic');
    expect((classicProps[0].config as QuickRoundConfig).durationSec).toBe(60);
  });

  it('does not shorten a round with no starter word', async () => {
    render(<QuickModeAdapter config={config('blast')} onDone={vi.fn()} onQuit={vi.fn()} />);
    await screen.findByTestId('mock-blast');
    expect((blastProps[0].config as QuickRoundConfig).durationSec).toBe(60);
  });
});
