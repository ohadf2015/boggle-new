/** The real engine under the board: a new settings list on each render made it set the round up again and again. */
import { act, render } from '@testing-library/react';
import { QuickClassicBoard } from '../QuickClassicBoard';
import type { QuickRoundConfig } from '../../types';

const { capture } = vi.hoisted(() => ({ capture: vi.fn() }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture } }));
vi.mock('@/components/game/InGameScreen', () => ({ __esModule: true, default: () => null }));

const config = {
  mode: 'classic', seed: 's-loop', language: 'en', durationSec: 60,
  grid: [['C', 'A'], ['T', 'S']], totalWords: 20, perfectScore: 200,
} as QuickRoundConfig;

describe('QuickClassicBoard with the real engine', () => {
  it('sets a round up once, however often it renders', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ success: true, words: { easy: [], medium: [], hard: [] } }))));
    const props = { config, onDone: vi.fn(), onQuit: vi.fn() };
    const view = render(<div />);
    const setUps = () => capture.mock.calls.filter(([name]) => name === 'singleplayer_grid_ready').length;
    // An endless loop never lets a render settle, so the board is taken away after 20 rounds of it.
    capture.mockImplementation(() => { if (setUps() > 20) view.unmount(); });
    for (let i = 0; i < 5 && setUps() <= 20; i++) await act(async () => { view.rerender(<QuickClassicBoard {...props} />); });
    expect(setUps()).toBe(1);
    view.unmount();
    vi.unstubAllGlobals();
  });
});
