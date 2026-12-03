import React, { useEffect } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { DailyRevealProvider } from '../reveal/DailyRevealContext';
import { DailyScoreboard } from '../DailyScoreboard';

function Viewed({ onView }: { onView: () => void }) {
  useEffect(() => { onView(); }, [onView]);
  return <p>fold body</p>;
}

function renderBoard(onView = vi.fn()) {
  render(
    <LanguageProvider initialLanguage="en">
      <DailyScoreboard
        hero={<section data-testid="hero">hero</section>}
        primary={<button type="button">Next</button>}
        hook={<p>streak</p>}
        board={<div>board</div>}
        folds={[
          { id: 'words', title: 'Your words', summary: '7 words', body: <Viewed onView={onView} /> },
          { id: 'stats', title: 'Stats', body: <p>stats body</p> },
        ]}
      />
    </LanguageProvider>,
  );
  return onView;
}

describe('DailyScoreboard', () => {
  it('Given the four parts, When it renders, Then they come in priority order as at most four top-level groups', () => {
    renderBoard();
    const groups = [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));
    expect(groups).toEqual(['hero', 'primary', 'hook', 'board']);
  });

  it('Given rivals, Then they sit right under the hero, before the one next step', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <DailyScoreboard hero={<p>hero</p>} rivals={<p>rivals</p>} primary={<button type="button">Next</button>} />
      </LanguageProvider>,
    );
    const groups = [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));
    expect(groups).toEqual(['hero', 'rivals', 'primary']);
    expect(document.querySelectorAll('[data-results-primary]')).toHaveLength(1);
  });

  it('Given a primary action, Then exactly one element is marked primary', () => {
    renderBoard();
    expect(document.querySelectorAll('[data-results-primary]')).toHaveLength(1);
    expect(document.querySelector('[data-results-primary]')).toHaveTextContent('Next');
  });

  it('Given closed folds, Then their bodies are not mounted, so nothing inside fires a viewed event', () => {
    const onView = renderBoard();
    expect(screen.getByRole('button', { name: /Your words/ })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('fold body')).not.toBeInTheDocument();
    expect(onView).not.toHaveBeenCalled();
  });

  it('Given a closed fold, When the player opens it, Then its body mounts', () => {
    const onView = renderBoard();
    fireEvent.click(screen.getByRole('button', { name: /Your words/ }));
    expect(screen.getByText('fold body')).toBeInTheDocument();
    expect(onView).toHaveBeenCalledTimes(1);
  });

  it('Given empty optional parts, Then no empty group is rendered', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <DailyScoreboard hero={<section>hero</section>} primary={<button type="button">Next</button>} hook={null} board={null} folds={[{ id: 'x', title: 'X', body: null }]} />
      </LanguageProvider>,
    );
    const groups = [...document.querySelectorAll('[data-scoreboard-group]')].map((g) => g.getAttribute('data-scoreboard-group'));
    expect(groups).toEqual(['hero', 'primary']);
    expect(screen.queryByRole('button', { name: 'X' })).not.toBeInTheDocument();
  });

  it('given a playing reveal, then the one next step enters after the hero beats, and is settled once the reveal ends', () => {
    vi.useFakeTimers();
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: false, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() })) as unknown as typeof window.matchMedia;
    render(
      <DailyRevealProvider celebrate={false}>
        <DailyScoreboard hero={<section>hero</section>} primary={<button type="button">Next</button>} />
      </DailyRevealProvider>,
    );
    const primary = document.querySelector('[data-results-primary]') as HTMLElement;
    expect(primary).toHaveAttribute('data-entrance', 'waiting');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(primary).toHaveAttribute('data-entrance', 'in');
    vi.useRealTimers();
  });
});
