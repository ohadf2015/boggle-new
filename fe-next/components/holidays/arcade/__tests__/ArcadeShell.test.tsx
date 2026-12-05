import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/hooks/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => true }));
vi.mock('@/components/multiplayer/round/MpRoundMute', () => ({ MpRoundMute: () => <button data-testid="mp-round-mute" /> }));
vi.mock('@/components/daily/holiday/HolidayMascotPop', () => ({ default: () => <div data-testid="mascot" /> }));

import ArcadeShell from '../ArcadeShell';

describe('ArcadeShell header', () => {
  it('Given a game screen, then mute and mascot live in the header, so nothing floats over or sits above the game', () => {
    render(
      <ArcadeShell holiday="hanukkah" game="latke" score={0} onExit={() => {}}>
        <div />
      </ArcadeShell>,
    );
    const header = screen.getByRole('banner');
    expect(header).toContainElement(screen.getByTestId('mp-round-mute'));
    expect(header).toContainElement(screen.getByTestId('mascot'));
  });
});
