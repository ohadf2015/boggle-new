import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { decideDisplayName } from '@/contexts/auth/profileNamePrecedence';
import { getOnboardingData } from '@/utils/onboardingStorage';

const trackGrowthEvent = vi.fn();
let onCrazyGames = false;

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: onCrazyGames }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => trackGrowthEvent(...a) }));
vi.mock('@/components/auth/GoogleSignInButton', () => ({
  __esModule: true,
  default: ({ onIntent }: { onIntent?: () => void }) => <button type="button" onClick={onIntent}>google</button>,
}));

import { EntryKeepName } from '../EntryKeepName';

const nameOfNewAccount = () => {
  const saved = getOnboardingData();
  return decideDisplayName({
    ftueName: saved?.displayName,
    ftueNameEdited: saved?.nameEdited,
    oauthName: 'Google Person',
    randomFallback: 'Random',
  }).displayName;
};

describe('EntryKeepName', () => {
  beforeEach(() => {
    localStorage.clear();
    trackGrowthEvent.mockClear();
    onCrazyGames = false;
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID', 'test-client');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('a new account gets the name on the card, not the Google name, after the tap', () => {
    render(<EntryKeepName name=" Baron Waffle " />);
    expect(nameOfNewAccount()).toBe('Google Person');
    fireEvent.click(screen.getByText('google'));
    expect(nameOfNewAccount()).toBe('Baron Waffle');
  });

  it('does not save a name the game would refuse', () => {
    render(<EntryKeepName name="" />);
    fireEvent.click(screen.getByText('google'));
    expect(getOnboardingData()).toBeNull();
  });

  it('reports one impression, and stays away on CrazyGames', () => {
    const { rerender } = render(<EntryKeepName name="A name" />);
    rerender(<EntryKeepName name="Another" />);
    expect(trackGrowthEvent).toHaveBeenCalledTimes(1);
    onCrazyGames = true;
    const { container } = render(<EntryKeepName name="A name" />);
    expect(container).toBeEmptyDOMElement();
  });
});
