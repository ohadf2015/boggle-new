// @vitest-environment jsdom
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }) }));
vi.mock('@/contexts/NavigationContext', () => ({ useHideNavigation: () => () => {} }));
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => ({ playSound: vi.fn() }) }));
vi.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));
vi.mock('@/hooks/useCrosswordGame', () => ({
  useCrosswordGame: () => ({
    state: { status: 'solved', revealed: [], entries: {}, active: { row: 0, col: 0 }, dir: 'across', puzzle: { slots: [] } },
    activeSlot: null, elapsedMs: 0,
    focusCell: vi.fn(), toggleDir: vi.fn(), inputLetter: vi.fn(), backspace: vi.fn(),
    moveInSlot: vi.fn(), moveVertical: vi.fn(), revealCell: vi.fn(), revealWord: vi.fn(), checkAll: vi.fn(),
    nextSlot: vi.fn(), focusSlot: vi.fn(), reset: vi.fn(),
  }),
}));
vi.mock('@/lib/crossword/stats', () => ({ crosswordStats: () => ({ percent: 0, wordsSolved: 0, wordsTotal: 4, totalCells: 16, filledCells: 0, correctCells: 0 }), solvedSlotIds: () => [] }));
const auth = vi.hoisted(() => ({ user: null as { id: string } | null, loading: false }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('../CrosswordSolvedCard', () => ({
  CrosswordSolvedCard: ({ soloAward }: { soloAward: unknown }) => <div data-testid="solved">{JSON.stringify(soloAward)}</div>,
}));
vi.mock('../CrosswordGrid', () => ({ CrosswordGrid: () => <div /> }));
vi.mock('@/components/mascot/GameMascotReactions', () => ({ GameMascotReactions: () => null }));
vi.mock('../CrosswordKeyboard', () => ({ CrosswordKeyboard: () => <div data-testid="kbd" /> }));
vi.mock('../ClueBar', () => ({ ClueBar: () => <div /> }));
vi.mock('../CrosswordClueList', () => ({ CrosswordClueList: () => <div /> }));
vi.mock('../CrosswordMasthead', () => ({ CrosswordMasthead: () => <div /> }));
vi.mock('../CrosswordFx', () => ({ CrosswordFx: () => null }));
vi.mock('../ClueScramble', () => ({ ClueScramble: () => null }));

import { CrosswordView } from '../CrosswordView';

const puzzle = { id: 'en-x', locale: 'en', size: 4, rtl: false, cells: [], slots: [], difficulty: 'easy', source: 'generated' } as never;
const award = () => JSON.parse(screen.getByTestId('solved').textContent ?? 'null');

describe('coins on a solved crossword', () => {
  beforeEach(() => {
    localStorage.clear();
    auth.loading = false;
  });

  it('show for a guest, whose balance is on the device', () => {
    auth.user = null;
    render(<CrosswordView puzzle={puzzle} />);
    expect(award().awarded).toBeGreaterThan(0);
  });

  it('leave once a restored puzzle learns who is playing', () => {
    Object.assign(auth, { user: null, loading: true });
    const { rerender } = render(<CrosswordView puzzle={puzzle} />);
    expect(award().awarded).toBeNull();
    Object.assign(auth, { user: { id: 'u1' }, loading: false });
    rerender(<CrosswordView puzzle={puzzle} />);
    expect(award().awarded).toBeNull();
  });

  it('stay out for an account, which is not paid for it', () => {
    auth.user = { id: 'u1' };
    render(<CrosswordView puzzle={puzzle} />);
    expect(award()).toEqual({ awarded: null, bonus: 0, claimed: false });
  });
});
