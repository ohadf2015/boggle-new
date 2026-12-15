'use client';

import { useAuth } from '@/contexts/AuthContext';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';
import { getStoredCustomAvatar } from '@/utils/profileStorage';

/** The avatar the student is wearing: the profile for a signed-in player, the stored avatar for a guest. */
export function useStudentAvatar(): CustomAvatarConfig {
  const { profile } = useAuth();
  return resolveAvatarConfig(profile?.avatar_config ?? getStoredCustomAvatar(), profile?.id ?? 'guest');
}
