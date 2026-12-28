import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import WordFormingArea from '@/components/game/WordFormingArea';
import { Board3dProvider } from '../board3dContext';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguageSafe: () => ({ t: (k: string) => k }) }));
vi.mock('@/contexts/AccessibilityContext', () => ({ useCosyMode: () => false }));

const view = { on: true, live: true };
const fb = (type: 'accepted' | 'rejected', word: string) => ({ id: '1', type, word, score: 40, message: type === 'rejected' ? 'Not a word' : undefined, timestamp: 1 });

describe('the word chip on a 3D board', () => {
  it('stands the letters up while spelling, in reading order for Hebrew', () => {
    render(<Board3dProvider value={view}><WordFormingArea word="שלום" letterCount={4} compact /></Board3dProvider>);
    const blocks = screen.getByTestId('word-blocks');
    expect(blocks.getAttribute('dir')).toBe('rtl');
    expect(blocks.querySelectorAll('[aria-hidden="true"]')).toHaveLength(4);
    expect(blocks.dataset.state).toBe('live');
  });

  it('turns lime when the word is accepted and leaves the number to the board', () => {
    render(<Board3dProvider value={view}><WordFormingArea word="" letterCount={0} compact feedback={fb('accepted', 'STAR')} /></Board3dProvider>);
    expect(screen.getByTestId('word-blocks').dataset.state).toBe('ok');
    expect(screen.queryByText('+40')).toBeNull();
    expect(screen.getByLabelText('wordFeedback.accepted')).toBeTruthy();
  });

  it('still says why a word was turned down', () => {
    render(<Board3dProvider value={view}><WordFormingArea word="" letterCount={0} compact feedback={fb('rejected', 'ZZZ')} /></Board3dProvider>);
    expect(screen.queryByTestId('word-blocks')).toBeNull();
    expect(screen.getByText('Not a word')).toBeTruthy();
  });

  it('keeps the flat pill everywhere else', () => {
    render(<WordFormingArea word="STAR" letterCount={4} compact />);
    expect(screen.queryByTestId('word-blocks')).toBeNull();
    expect(screen.getByText('STAR')).toBeTruthy();
  });
});
