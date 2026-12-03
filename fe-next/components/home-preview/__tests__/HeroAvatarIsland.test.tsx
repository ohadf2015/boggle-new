import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/components/Avatar', () => ({
  default: ({ userId, avatarImage, pixelSize }: { userId?: string; avatarImage?: string; pixelSize?: number }) => (
    <div data-testid={`avatar-${userId}`} data-image={avatarImage ?? ''} data-px={pixelSize} />
  ),
}));
vi.mock('@/components/quick-play/QuickResultsFx', () => ({ QuickResultsRays: () => null, SparkleLoop: () => null }));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, updateProfile: vi.fn(), refreshProfile: vi.fn() }),
}));
vi.mock('@/hooks/useAvatarPremium', () => ({ useAvatarPremium: () => null }));
vi.mock('next/dynamic', () => ({
  default: () =>
    function BuilderStub({ isOpen }: { isOpen: boolean }) {
      return isOpen ? <div role="dialog" data-testid="avatar-builder" /> : null;
    },
}));
vi.mock('@/utils/growthTracking', () => ({ trackLandingCtaClick: vi.fn() }));

import HeroAvatarIsland from '../HeroAvatarIsland';
import { CrewAvatarSlot } from '../CrewAvatarSlot';

import { en } from '@/translations/en';

const t = (key: string, params: Record<string, string | number> = {}) => {
  const v = key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], en);
  return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? '')) : key;
};

describe('HeroAvatarIsland', () => {
  it('given crew rows publish avatar slots, then the island portals each friend\'s avatar into its own box and drops it on unmount', () => {
    const { unmount } = render(
      <>
        <CrewAvatarSlot slotKey="crew-bea" userId="bea" customAvatar={null} avatarImage="https://img/bea.png" />
        <CrewAvatarSlot slotKey="crew-cal" userId="cal" customAvatar={null} />
        <HeroAvatarIsland />
      </>,
    );
    expect(screen.getByTestId('crew-avatar-crew-bea').querySelector('[data-testid="avatar-bea"]')).not.toBeNull();
    expect(screen.getByTestId('crew-avatar-crew-cal').querySelector('[data-testid="avatar-cal"]')).not.toBeNull();
    expect(screen.getByTestId('avatar-bea').getAttribute('data-image')).toBe('https://img/bea.png');
    unmount();
    render(<HeroAvatarIsland />);
    expect(screen.queryByTestId('avatar-bea')).toBeNull();
  });

});
