import React from 'react';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DailyResultsHero } from '../DailyResultsHero';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { fireConfetti } from '@/utils/confettiUtils';
import { DailyRevealProvider } from '../reveal/DailyRevealContext';
import { setReducedEffects } from '@/hooks/useReducedEffects';

vi.mock('@/utils/confettiUtils', () => ({ fireConfetti: vi.fn() }));
vi.mock('@/components/Avatar', () => ({ default: ({ mood }: { mood?: string }) => <div data-testid="avatar" data-mood={mood} /> }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/en/daily/word-hunt',
  useSearchParams: () => new URLSearchParams(),
}));

const playedStatus = {
  today: { wordHunt: true, wordWheel: true, wordTower: false, connections: false },
  streak: { current: 4, longest: 9 },
  allCompletedDates: [],
  freezeCount: 0,
  loading: false,
  fromServer: true,
  freezeApplied: undefined,
  refresh: vi.fn(),
};
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => playedStatus }));

function renderHero(props: Partial<React.ComponentProps<typeof DailyResultsHero>> = {}) {
  return render(
    <LanguageProvider initialLanguage="en">
      <DailyResultsHero mode="word-hunt" outcome="win" headline="Solved!" score={420} {...props} />
    </LanguageProvider>,
  );
}

describe('DailyResultsHero', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('reduce'), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  });

  it('Given the OS asks for reduced motion, Then everything renders settled: no entrance, no count-up, no confetti', () => {
    vi.useFakeTimers();
    renderHero({ celebrate: true });
    act(() => { vi.advanceTimersByTime(3000); });
    vi.useRealTimers();
    expect(fireConfetti).not.toHaveBeenCalled();
    const hero = screen.getByTestId('daily-results-hero');
    expect(hero).toHaveAttribute('data-reveal', 'done');
    expect(hero).toHaveAttribute('data-entrance', 'none');
    expect(screen.getByTestId('daily-results-score')).toHaveTextContent('420');
  });

  it('Given a finished mode, When the hero renders, Then it names the mode from the shared registry and shows the outcome', () => {
    renderHero();
    const hero = screen.getByTestId('daily-results-hero');
    expect(hero).toHaveAttribute('data-mode', 'word-hunt');
    expect(hero).toHaveAttribute('data-outcome', 'win');
    expect(within(hero).getByText('Word Hunt')).toBeInTheDocument();
    expect(within(hero).getByRole('heading', { name: 'Solved!' })).toBeInTheDocument();
    expect(within(hero).getByTestId('daily-results-score')).toHaveTextContent('420');
  });

  it('Given a rank in a field, When the hero renders, Then it shows the place and percentile among today\'s players', () => {
    renderHero({ rank: { position: 7, total: 120 } });
    const rank = screen.getByTestId('daily-results-rank');
    expect(rank).toHaveTextContent('#7 of 120 today');
    expect(rank).toHaveTextContent('Top 6%');
  });

  it('Given a rank without a field size, Then it shows the place alone', () => {
    renderHero({ rank: { position: 4 } });
    expect(screen.getByTestId('daily-results-rank')).toHaveTextContent('#4 today');
    expect(screen.getByTestId('daily-results-rank')).not.toHaveTextContent('Top');
  });

  it('Given the rank has not arrived, Then its line is reserved empty so the CTA below never jumps', () => {
    renderHero({ rank: { position: null } });
    expect(screen.getByTestId('daily-results-rank')).toHaveTextContent('');
  });

  it('Given the hero, Then the trail, streak and social cards live outside it (hook line), keeping the hero short', () => {
    renderHero();
    const hero = screen.getByTestId('daily-results-hero');
    expect(within(hero).queryByTestId('daily-trail')).not.toBeInTheDocument();
    expect(within(hero).queryByTestId('results-social-slot')).not.toBeInTheDocument();
    expect(within(hero).getByTestId('results-avatar-stage')).toBeInTheDocument();
  });

  it('Given mode stats, When the hero renders, Then every stat cell shows value and label', () => {
    renderHero({ stats: [{ value: 3, label: 'Tries' }, { value: 'CRANE', label: 'Target' }] });
    const cells = screen.getAllByTestId('daily-results-stat');
    expect(cells).toHaveLength(2);
    expect(cells[1]).toHaveTextContent('CRANE');
    expect(cells[1]).toHaveTextContent('Target');
  });

  it('Given a fresh win, When the hero mounts, Then it celebrates exactly once', () => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: false, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    vi.useFakeTimers();
    const { rerender } = renderHero({ celebrate: true });
    rerender(
      <LanguageProvider initialLanguage="en">
        <DailyResultsHero mode="word-hunt" outcome="win" headline="Solved!" score={420} celebrate />
      </LanguageProvider>,
    );
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
    expect(fireConfetti).toHaveBeenCalledTimes(1);
  });

  it('Given a loss or a revisit, When the hero mounts, Then there is no confetti', () => {
    vi.useFakeTimers();
    renderHero({ outcome: 'loss', celebrate: true });
    renderHero({ outcome: 'win', celebrate: false });
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
    expect(fireConfetti).not.toHaveBeenCalled();
  });

  it('Given the score post may still be landing, When the hero has been up a moment, Then it re-asks the server once so streak and trail catch up', () => {
    vi.useFakeTimers();
    renderHero();
    expect(playedStatus.refresh).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2000);
    expect(playedStatus.refresh).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(10000);
    expect(playedStatus.refresh).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  describe('with motion allowed', () => {
    beforeEach(() => {
      window.matchMedia = vi.fn().mockImplementation((q: string) => ({
        matches: false, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
      })) as unknown as typeof window.matchMedia;
    });

    it('Given a fresh finish, When the player taps the hero mid-reveal, Then the sequence settles at once', () => {
      vi.useFakeTimers();
      renderHero({ celebrate: true });
      const hero = screen.getByTestId('daily-results-hero');
      expect(hero).toHaveAttribute('data-reveal', 'playing');
      fireEvent.click(hero);
      expect(hero).toHaveAttribute('data-reveal', 'done');
      expect(screen.getByTestId('daily-results-score')).toHaveTextContent('420');
      vi.useRealTimers();
    });

    it('Given a revisit, Then a short entrance still plays: the score counts up and settles under a second', () => {
      vi.useFakeTimers();
      renderHero({ celebrate: false });
      const hero = screen.getByTestId('daily-results-hero');
      expect(hero).toHaveAttribute('data-reveal', 'playing');
      expect(hero).toHaveAttribute('data-entrance', 'short');
      expect(screen.getByTestId('daily-results-score')).toHaveTextContent('0');
      act(() => { vi.advanceTimersByTime(1500); });
      expect(hero).toHaveAttribute('data-reveal', 'done');
      vi.useRealTimers();
    });

    it('Given a revisit win, Then a small in-card puff celebrates (never the full-screen confetti)', () => {
      vi.useFakeTimers();
      renderHero({ celebrate: false, outcome: 'win' });
      act(() => { vi.advanceTimersByTime(1500); });
      vi.useRealTimers();
      expect(fireConfetti).not.toHaveBeenCalled();
      expect(screen.getByTestId('daily-results-hero')).toHaveAttribute('data-celebration', 'puff');
    });

    it('Given a phone flagged low-end (full-screen confetti is skipped there), Then a first-finish win still celebrates with the in-card puff', () => {
      document.documentElement.classList.add('low-end-device');
      vi.useFakeTimers();
      renderHero({ celebrate: true, outcome: 'win' });
      act(() => { vi.advanceTimersByTime(3000); });
      vi.useRealTimers();
      document.documentElement.classList.remove('low-end-device');
      expect(fireConfetti).not.toHaveBeenCalled();
      expect(screen.getByTestId('daily-results-hero')).toHaveAttribute('data-celebration', 'puff');
      expect(screen.getAllByTestId('quick-confetti').length).toBe(1);
    });

    it('Given a revisit loss, Then there is no celebration at all', () => {
      renderHero({ celebrate: false, outcome: 'loss' });
      expect(screen.getByTestId('daily-results-hero')).toHaveAttribute('data-celebration', 'none');
    });

    it('Given the in-game "reduce effects" switch, Then the entrance and count-up still play but no confetti', () => {
      setReducedEffects(true);
      vi.useFakeTimers();
      renderHero({ celebrate: true });
      const hero = screen.getByTestId('daily-results-hero');
      expect(hero).toHaveAttribute('data-entrance', 'full');
      act(() => { vi.advanceTimersByTime(3000); });
      vi.useRealTimers();
      setReducedEffects(false);
      expect(fireConfetti).not.toHaveBeenCalled();
      expect(hero).toHaveAttribute('data-celebration', 'none');
    });

    it('Given today\'s place arrives after the entrance, Then it pops in rather than appearing flat', () => {
      const { rerender } = renderHero({ celebrate: false, rank: { position: null } });
      rerender(
        <LanguageProvider initialLanguage="en">
          <DailyResultsHero mode="word-hunt" outcome="win" headline="Solved!" score={420} rank={{ position: 7, total: 120 }} />
        </LanguageProvider>,
      );
      expect(screen.getByTestId('daily-results-rank').firstElementChild).toHaveAttribute('data-entrance', 'pop');
    });

    it('Given a screen that mounts the hero twice (mobile + desktop), Then a fresh win fires confetti once', () => {
      vi.useFakeTimers();
      render(
        <LanguageProvider initialLanguage="en">
          <DailyRevealProvider celebrate>
            <DailyResultsHero mode="word-hunt" outcome="win" headline="Solved!" score={420} celebrate />
            <DailyResultsHero mode="word-hunt" outcome="win" headline="Solved!" score={420} celebrate />
          </DailyRevealProvider>
        </LanguageProvider>,
      );
      act(() => { vi.advanceTimersByTime(3000); });
      vi.useRealTimers();
      expect(fireConfetti).toHaveBeenCalledTimes(1);
    });

    it('Given StrictMode, Then a fresh win still fires confetti', () => {
      vi.useFakeTimers();
      render(
        <React.StrictMode>
          <LanguageProvider initialLanguage="en">
            <DailyResultsHero mode="word-hunt" outcome="win" headline="Solved!" score={420} celebrate />
          </LanguageProvider>
        </React.StrictMode>,
      );
      act(() => { vi.advanceTimersByTime(1000); });
      vi.useRealTimers();
      expect(fireConfetti).toHaveBeenCalledTimes(1);
    });
  });
});

describe('DailyResultsHero remounted after the reveal (tab switch)', () => {
  it('Given the shared reveal already finished, When the hero remounts, Then it renders settled with no confetti', () => {
    vi.useFakeTimers();
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: false, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    function Screen({ tab }: { tab: number }) {
      return (
        <LanguageProvider initialLanguage="en">
          <DailyRevealProvider celebrate>
            {tab === 0 ? <DailyResultsHero key="a" mode="word-hunt" outcome="win" headline="Solved!" score={420} celebrate /> : <div />}
          </DailyRevealProvider>
        </LanguageProvider>
      );
    }
    const { rerender } = render(<Screen tab={0} />);
    act(() => { vi.advanceTimersByTime(3000); });
    vi.mocked(fireConfetti).mockClear();
    rerender(<Screen tab={1} />);
    rerender(<Screen tab={0} />);
    const hero = screen.getByTestId('daily-results-hero');
    expect(hero).toHaveAttribute('data-reveal', 'done');
    expect(screen.getByTestId('daily-results-score')).toHaveTextContent('420');
    act(() => { vi.advanceTimersByTime(3000); });
    vi.useRealTimers();
    expect(fireConfetti).not.toHaveBeenCalled();
  });

  it('puts the player avatar on top of every daily result, calm after a loss', () => {
    const { unmount } = renderHero({ outcome: 'win' });
    expect(screen.getByTestId('results-avatar-stage')).toBeTruthy();
    unmount();
    renderHero({ outcome: 'loss' });
    expect(screen.getByTestId('avatar').dataset.mood).toBe('idle');
  });
});
