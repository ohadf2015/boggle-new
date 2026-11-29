import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LobbyPresetCards } from '../LobbyPresetCards';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k }),
}));

describe('LobbyPresetCards selected ring room', () => {
  it('Given a selected preset, When rendered, Then the radiogroup pads all sides so the pink ring + offset is not clipped by an ancestor', () => {
    render(<LobbyPresetCards active="classic" onApply={() => {}} />);
    const group = screen.getByRole('radiogroup');
    // ring-[3px] + ring-offset-2 = 5px outside the card; p-1.5 (6px) keeps it inside the box.
    expect(group.className).toMatch(/(^|\s)p-1\.5(\s|$)/);
  });
});
