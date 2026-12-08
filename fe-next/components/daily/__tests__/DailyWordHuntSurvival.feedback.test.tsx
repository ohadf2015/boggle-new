import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DailyWordHuntSurvival from '../DailyWordHuntSurvival';
import type { LetterGrid } from '@/types';

// Mock framer-motion to avoid matchMedia issues
vi.mock('framer-motion', () => {
  const motion = new Proxy({}, {
    get: (_, tag: string) => ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, whileHover, whileTap, transition, variants, layout, ...domProps } = props as Record<string, unknown>;
      return React.createElement(tag, domProps, children as React.ReactNode);
    },
  });
  return {
    motion,
    m: motion,
    LazyMotion: ({ children }: React.PropsWithChildren) => <>{children}</>,
    domAnimation: {},
    AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
    useReducedMotion: () => false,
  };
});

// Mock hooks and components
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => key,
    language: 'en',
    setLanguage: vi.fn(),
  }),
  useLanguageSafe: () => ({
    t: (key: string) => key,
    language: 'en',
    setLanguage: vi.fn(),
  }),
}));

vi.mock('@/contexts/NavigationContext', () => ({
  useRegisterHeaderAudioControl: () => undefined,
  useHideNavigation: () => vi.fn(),
}));

vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => ({
    playWordAcceptedSound: vi.fn(),
    playComboSound: vi.fn(),
    playErrorSound: vi.fn(),
    setGameActive: vi.fn(),
    playSound: vi.fn(),
  }),
}));

vi.mock('@/contexts/MusicContext', () => ({
  useMusic: () => ({
    playMusic: vi.fn(),
    stopMusic: vi.fn(),
    fadeToTrack: vi.fn(),
    isMuted: false,
    toggleMute: vi.fn(),
    TRACKS: {
      BOSSA_ARCADE: 'bossa_arcade',
      MENU: 'menu',
      GAME: 'game',
    },
  }),
}));


vi.mock('@/hooks/useDevicePerformance', () => ({
  useDevicePerformance: () => ({
    isLowEnd: false,
    enableComplexAnimations: true,
    prefersReducedMotion: false,
  }),
}));

// Mock useMediaQuery to simulate desktop view
const media = vi.hoisted(() => ({ shell: false }));
vi.mock('@/hooks/useMediaQuery', () => ({
  useMediaQuery: vi.fn((query: string) => {
    if (query === '(min-width: 1024px) and (min-height: 600px)') return media.shell;
    return query === '(min-width: 768px)';
  }),
  useIsDesktop: vi.fn(() => true),
}));

const grid: LetterGrid = [
  ['H', 'O', 'U'],
  ['S', 'E', 'L'],
  ['T', 'A', 'P'],
];

function renderHunt() {
  return render(
    <DailyWordHuntSurvival grid={grid} puzzleNumber={1} language="en" targetWord="HOUSE" onComplete={vi.fn()} onQuit={vi.fn()} />,
  );
}

const type = (word: string) => {
  for (const ch of word) fireEvent.keyDown(document, { key: ch.toLowerCase() });
};

/**
 * Word Hunt feedback restored from before the redesign: the result of the last
 * word stays readable under the clues (the board stage only flashes it), and a
 * word as long as the target warns that it will spend a try.
 */
describe('DailyWordHuntSurvival word feedback', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }) as unknown as typeof fetch;
  });

  it('Given an experienced player and a word that is not on the board, When submitted, Then the stage gives the reason once, with no life cost, and the pill row stays empty', async () => {
    localStorage.setItem('lexiclash_daily_challenge_progress', JSON.stringify({ challengesCompleted: 5 }));
    renderHunt();
    type('ht');
    fireEvent.keyDown(document, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('hunt-stage-reason')).toBeInTheDocument());
    expect(screen.getByTestId('hunt-stage-reason').textContent).toContain('wordVerdict.notOnBoard');
    expect(screen.getByTestId('hunt-stage-reason').textContent).not.toContain('withPenalty');
    expect(screen.queryByTestId('hunt-feedback-pill')).toBeNull();
    localStorage.removeItem('lexiclash_daily_challenge_progress');
  });

  it('Given a typed word with a letter the board does not have, When Enter is pressed, Then the stage says it is not on the board', async () => {
    localStorage.setItem('lexiclash_daily_challenge_progress', JSON.stringify({ challengesCompleted: 5 }));
    renderHunt();
    type('zap');
    fireEvent.keyDown(document, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('hunt-stage-reason')).toBeInTheDocument());
    expect(screen.getByTestId('hunt-stage').textContent).toContain('ZAP');
    expect(screen.getByTestId('hunt-stage').getAttribute('data-verdict')).toBe('bad');
    localStorage.removeItem('lexiclash_daily_challenge_progress');
  });

  it('Given a timed round and a word still being checked, When the next word lands first and then the late verdict arrives, Then the late verdict still shows for its word', async () => {
    let answer: (r: Response) => void = () => {};
    global.fetch = vi.fn((url: string) =>
      String(url).includes('/api/dictionary/check')
        ? new Promise<Response>((resolve) => { answer = resolve; })
        : Promise.resolve({ ok: false, json: async () => ({}) } as Response),
    ) as unknown as typeof fetch;
    render(
      <DailyWordHuntSurvival grid={grid} puzzleNumber={1} language="en" targetWord="HOUSE" timeLimitSec={90} onComplete={vi.fn()} onQuit={vi.fn()} />,
    );
    type('sea');
    fireEvent.keyDown(document, { key: 'Enter' });
    type('ht');
    fireEvent.keyDown(document, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('hunt-stage').getAttribute('data-verdict')).toBe('bad'));
    expect(screen.queryByTestId('hunt-feedback-pill')).toBeNull();

    answer(new Response(JSON.stringify({ isValid: false, source: 'dictionary' })));

    const late = await screen.findByTestId('hunt-feedback-pill');
    expect(late.getAttribute('data-type')).toBe('not-in-dictionary');
    expect(late.textContent).toContain('SEA');
  });

  it('Given a first game, When a word is not on the board, Then the stage names it without a life cost', async () => {
    localStorage.removeItem('lexiclash_daily_challenge_progress');
    renderHunt();
    type('ht');
    fireEvent.keyDown(document, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('hunt-stage-reason')).toBeInTheDocument());
    expect(screen.getByTestId('hunt-stage-reason').textContent).toContain('wordVerdict.notOnBoard');
    expect(screen.getByTestId('hunt-stage-reason').textContent).not.toContain('withPenalty');
  });

  it('Given a phone, Then no row is reserved for a verdict pill: the stage shows verdicts and the board gets the height', () => {
    renderHunt();
    expect(screen.queryByTestId('hunt-feedback-row')).toBeNull();
    expect(screen.queryByTestId('hunt-feedback-pill')).toBeNull();
  });

  it('Given a word as long as the target is being typed, Then the clues warn it will spend a try', async () => {
    renderHunt();
    type('hous');
    expect(screen.queryByTestId('match-target-warning')).toBeNull();
    type('e');
    await waitFor(() => expect(screen.getByTestId('match-target-warning')).toBeInTheDocument());
  });

  it('Given the target is solved, When the board locks, Then the answer pops over it and a tap opens results at once', async () => {
    const onComplete = vi.fn();
    render(<DailyWordHuntSurvival grid={grid} puzzleNumber={1} language="en" targetWord="HOUSE" onComplete={onComplete} onQuit={vi.fn()} />);
    type('house');
    fireEvent.keyDown(document, { key: 'Enter' });
    const finish = await screen.findByTestId('hunt-finish');
    expect(finish).toHaveAttribute('data-outcome', 'win');
    expect(screen.getAllByTestId('hunt-solved-letter').map(el => el.textContent).join('')).toBe('HOUSE');
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.click(finish);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
