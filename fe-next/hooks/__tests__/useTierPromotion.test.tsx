import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';

const { customMock } = vi.hoisted(() => ({ customMock: vi.fn() }));
vi.mock('react-hot-toast', () => ({
  default: Object.assign(vi.fn(), { custom: customMock }),
}));

import { useTierPromotion } from '../useTierPromotion';
import { LEADERBOARD_TIER_IDS, type LeaderboardTierDef } from '@/lib/ranked/leaderboardTiers';

const tier = (id: string) => ({ id, name: id, color: '#fff', glowColor: '#fff', imagePath: '/x.png' }) as unknown as LeaderboardTierDef;

describe('useTierPromotion', () => {
  beforeEach(() => {
    customMock.mockReset();
    localStorage.clear();
  });

  it('shows the promotion toast through react-hot-toast', () => {
    const [low, high] = [LEADERBOARD_TIER_IDS[0], LEADERBOARD_TIER_IDS[LEADERBOARD_TIER_IDS.length - 1]];
    localStorage.setItem('lexiclash_lb_tier_u1', low);
    const { rerender } = renderHook(
      ({ id }) => useTierPromotion({ userId: 'u1', currentTier: tier(id) }),
      { initialProps: { id: low } },
    );
    rerender({ id: high });
    expect(customMock).toHaveBeenCalledTimes(1);
    expect(customMock.mock.calls[0][1]).toMatchObject({ id: `tier-promotion-${high}`, position: 'top-center' });
  });
});
