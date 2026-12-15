/**
 * pickSignupCustomAvatar — on new-account creation, prefer the avatar the user
 * crafted during FTUE (persisted to localStorage) over the generated one.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/utils/profileStorage', () => ({
  getStoredCustomAvatar: vi.fn(),
}));

import { getStoredCustomAvatar } from '@/utils/profileStorage';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';
import { pickSignupCustomAvatar } from '@/contexts/auth/signupAvatar';

const mockGetStored = vi.mocked(getStoredCustomAvatar);

describe('pickSignupCustomAvatar', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the FTUE-crafted avatar when one is stored', () => {
    const crafted = { face: 'craftedFace' } as never;
    mockGetStored.mockReturnValue(crafted);

    expect(pickSignupCustomAvatar('user-1')).toBe(crafted);
  });

  it('falls back to the face every screen generates for that user id when none stored', () => {
    mockGetStored.mockReturnValue(null);

    expect(pickSignupCustomAvatar('user-1')).toEqual(resolveAvatarConfig(null, 'user-1'));
  });
});
