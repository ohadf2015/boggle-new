import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const state = vi.hoisted(() => ({ language: 'he', crazyGames: false, tier: 'unknown', canBrag: true }));
const trackGrowthEvent = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: state.language }) }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: state.crazyGames }) }));
vi.mock('@/hooks/useSocialCapabilities', () => ({ useSocialCapabilities: () => ({ tier: state.tier }) }));
vi.mock('@/components/share/BragButton', () => ({ useBragSharer: () => ({ canBrag: state.canBrag, me: null }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent }));

import { ShopliGameLink } from '../ShopliGameLink';

describe('ShopliGameLink', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(state, { language: 'he', crazyGames: false, tier: 'unknown', canBrag: true });
  });

  it.each([['en', 'us'], ['he', 'il'], ['es', 'es'], ['ru', 'ru']])('given %s, then it opens the %s price game with its utm tags', (language, region) => {
    state.language = language;
    render(<ShopliGameLink />);
    const link = screen.getByTestId('all-clear-shopli-link');
    expect(link).toHaveAttribute('href', `https://www.tryshopli.com/${region}/game?utm_source=lexiclash&utm_medium=referral&utm_campaign=daily_all_clear`);
    expect(link).toHaveAttribute('rel', 'sponsored noopener');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('given a click, then it records a specific event', () => {
    render(<ShopliGameLink />);
    fireEvent.click(screen.getByTestId('all-clear-shopli-link'));
    expect(trackGrowthEvent).toHaveBeenCalledWith('shopli_link_click', { placement: 'daily_all_clear', target: 'price_game', language: 'he' });
  });

  it.each([
    ['a language Shopli has no store in', { language: 'sv' }],
    ['CrazyGames', { crazyGames: true }],
    ['a declared child', { tier: 'child' }],
    ['a student', { canBrag: false }],
  ])('given %s, then nothing shows', (_who, over) => {
    Object.assign(state, over);
    const { container } = render(<ShopliGameLink />);
    expect(container).toBeEmptyDOMElement();
  });
});
