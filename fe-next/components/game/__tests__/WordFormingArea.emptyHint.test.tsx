import { render, screen } from '@testing-library/react';
import WordFormingArea from '../WordFormingArea';
import { RoundHintProvider } from '../roundHint';
import { ClassroomBoardProvider } from '@/components/education/live/classroomBoard';

vi.mock('framer-motion', () => ({
  m: {
    div: ({ children, layout, initial: _i, animate: _a, exit: _e, transition: _t, ...props }: Record<string, unknown> & { children?: React.ReactNode }) => (
      <div data-layout={layout ? 'on' : 'off'} {...props}>{children}</div>
    ),
    span: ({ children, initial: _i, animate: _a, exit: _e, transition: _t, ...props }: Record<string, unknown> & { children?: React.ReactNode }) => (
      <span {...props}>{children}</span>
    ),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguageSafe: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }) }));
vi.mock('@/contexts/AccessibilityContext', () => ({ useCosyMode: () => false }));
vi.mock('@/components/Avatar', () => ({ __esModule: true, default: () => null }));

describe('WordFormingArea empty state', () => {
  it('is a quiet pill that says what to do, not a faint dashed ghost', () => {
    render(<WordFormingArea word="" letterCount={0} />);
    const pill = screen.getByTestId('word-forming-empty');
    expect(pill).toHaveTextContent('game.wordChipEmpty');
    expect(pill.className).not.toContain('border-dashed');
  });
});

describe('WordFormingArea round hint', () => {
  it('given a hint, then it takes the word line instead of a card over the letters', () => {
    render(<RoundHintProvider value="Try STORM"><WordFormingArea word="" letterCount={0} /></RoundHintProvider>);
    expect(screen.getByTestId('word-forming-empty')).toHaveTextContent('Try STORM');
  });
});

describe('WordFormingArea empty state on a classroom board', () => {
  it('given the arcade board, then the hint stays faint cream on navy', () => {
    render(<WordFormingArea word="" letterCount={0} />);
    expect(screen.getByTestId('word-forming-empty').className).toContain('text-neo-cream/55');
  });

  it('given the arcade board inside a sky-skinned lesson page, then the hint swaps to page ink on a cream pill', () => {
    render(<WordFormingArea word="" letterCount={0} />);
    expect(screen.getByTestId('word-forming-empty')).toHaveClass(
      'edu-sky:bg-edu-surface',
      'edu-sky:border-edu-line/30',
      'edu-sky:text-edu-ink/70',
    );
  });

  it('given a classroom board, then the hint reads in page ink on a cream pill', () => {
    render(<ClassroomBoardProvider value><WordFormingArea word="" letterCount={0} /></ClassroomBoardProvider>);
    const pill = screen.getByTestId('word-forming-empty');
    expect(pill).toHaveClass('bg-edu-surface', 'text-edu-ink/70');
    expect(pill.className).not.toContain('neo-cream');
  });
});
