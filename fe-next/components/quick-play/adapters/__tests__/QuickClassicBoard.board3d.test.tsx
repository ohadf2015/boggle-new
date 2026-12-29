import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QuickClassicBoard } from '../QuickClassicBoard';
import type { QuickRoundConfig } from '../../types';

const h = vi.hoisted(() => ({ props: [] as Array<Record<string, unknown>>, feedback: null as unknown }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }) }));
vi.mock('@/hooks/usePostHogFlag', () => ({ usePostHogFlag: () => 'all' }));
vi.mock('@/components/singleplayer/game/hooks/useSinglePlayerCore', () => ({
  useSinglePlayerCore: () => ({
    grid: [['A', 'B'], ['C', 'D']], score: 0, foundWords: [], isPaused: false, isGameOver: false, timer: { remainingTime: 42 },
    combo: { comboLevelRef: { current: 0 } }, fireRoundActive: false, fireRoundRemaining: 0, earthquakeState: null, handleWordSubmit: vi.fn(),
    currentFeedback: h.feedback,
  }),
}));
vi.mock('@/components/game/InGameScreen', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => { h.props.push(props); return null; },
}));

const config = {
  mode: 'classic', seed: 's', language: 'en', durationSec: 60, grid: [['A', 'B'], ['C', 'D']], totalWords: 20, perfectScore: 200, ghosts: [],
} as unknown as QuickRoundConfig;
const board = () => <QuickClassicBoard config={config} onComplete={vi.fn()} />;
const last = () => h.props[h.props.length - 1].clientFeedback;
const cab = { id: 'accept-1', type: 'accepted', word: 'CAB', score: 10, timestamp: 1 };

describe('Quick Play on the 3D board', () => {
  beforeEach(() => { h.props.length = 0; h.feedback = null; sessionStorage.clear(); window.history.replaceState({}, '', '/en/quick-play'); });

  it('stays flat for everyone, even with every room switched on', () => {
    h.feedback = cab;
    render(board());
    act(() => {});
    expect(screen.queryByTestId('board-arena')).toBeNull();
    expect(last()).toBeNull();
  });

  it('tells the board about an accepted word when it is being checked, and keeps it for the word chip', () => {
    window.history.replaceState({}, '', '/en/quick-play?board3d=1');
    const { rerender } = render(board());
    act(() => {});
    h.feedback = cab;
    rerender(board());
    h.feedback = null;
    rerender(board());
    expect(screen.queryByTestId('board-arena')).toBeTruthy();
    expect(last()).toEqual(cab);
  });
});
