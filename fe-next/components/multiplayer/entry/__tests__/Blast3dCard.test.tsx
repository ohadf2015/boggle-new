import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

const state = { language: 'en', cg: false, online: true };
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: state.language, dir: 'ltr' }) }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: state.cg }) }));
vi.mock('@/hooks/useNetworkState', () => ({ useNetworkState: () => ({ online: state.online, rttMs: 20 }) }));
const exit = vi.fn();
vi.mock('@/hooks/useMpExit', () => ({ useMpExit: () => exit }));
const track = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));

import { Blast3dCard } from '../Blast3dCard';

const card = (over: Partial<typeof state> = {}) => {
  Object.assign(state, { language: 'en', cg: false, online: true }, over);
  render(<Blast3dCard />);
  return screen.queryByTestId('entry-blast3d');
};
afterEach(() => { cleanup(); track.mockClear(); });

it('opens a room that is already set to Blast Arena, and counts the choice', () => {
  const button = card({ language: 'he' })!;
  expect(button.querySelector('img')!.getAttribute('src')).toBe('/v2/blast-party-he.webp');
  fireEvent.click(button);
  expect(track).toHaveBeenCalledWith('mp_entry_choice', { choice: 'blast3d' });
  expect(exit).toHaveBeenCalledWith('open-blast3d');
});

it('stays away where the game cannot be played: other languages, no connection, another site', () => {
  expect(card({ language: 'ja' })).toBeNull();
  expect(card({ online: false })).toBeNull();
  expect(card({ cg: true })).toBeNull();
});
