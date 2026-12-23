// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

const portal = vi.hoisted(() => ({ isOnCrazyGamesPlatform: false }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => portal }));
vi.mock('@/hooks/useMobilePortrait', () => ({ useMobilePortrait: () => false }));
vi.mock('@/components/CrazyGamesBanner', () => ({ default: () => null }));

import { FreshAdSlot } from '../FreshAdSlot';

describe('FreshAdSlot', () => {
  it('holds space on CrazyGames, the only place that fills it, and none elsewhere', () => {
    portal.isOnCrazyGamesPlatform = false;
    expect(render(<FreshAdSlot />).container).toBeEmptyDOMElement();
    portal.isOnCrazyGamesPlatform = true;
    expect(render(<FreshAdSlot />).container.firstChild).toHaveClass('min-h-[122px]');
  });
});
