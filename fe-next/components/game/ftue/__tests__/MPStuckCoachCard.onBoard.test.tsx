import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (_key: string, fallback?: string, vars?: Record<string, string | number>) =>
      (fallback ?? _key).replace(/\{(\w+)\}/g, (_m, k: string) => String(vars?.[k] ?? '')),
    dir: 'ltr',
    language: 'en',
  }),
}));

import { MPStuckCoachCard } from '../MPStuckCoachCard';

describe('MPStuckCoachCard with the word lit on the board', () => {
  it('Given a word lit on the board, Then it names the word and how to spell it, by swipe or by taps', () => {
    render(<MPStuckCoachCard stage="idle-nudge" exampleWord="time" boardLetters={4} onDismiss={() => {}} />);
    expect(screen.getByRole('status').textContent).toBe('Try TIME: slide from 1 to 4, or tap the letters in order');
  });

  it('Given a word lit on the board, Then the mascot replaces the mini drag diagram', () => {
    render(<MPStuckCoachCard stage="idle-nudge" exampleWord="time" boardLetters={4} onDismiss={() => {}} />);
    expect(screen.queryByTestId('drag-hint-diagram')).toBeNull();
    expect(screen.getByTestId('coach-mascot')).toBeInTheDocument();
  });

  it('Given no word on the board yet, Then the card keeps its usual copy and diagram', () => {
    render(<MPStuckCoachCard stage="idle-nudge" exampleWord="time" onDismiss={() => {}} />);
    expect(screen.getByTestId('drag-hint-diagram')).toBeInTheDocument();
  });
});
