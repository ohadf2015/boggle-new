/**
 * New-account custom avatar selection.
 *
 * `createNewProfile` runs only when a Supabase profile row is genuinely absent
 * (PGRST116). At that moment a guest may have just crafted a custom avatar in
 * the FTUE (persisted to localStorage via setStoredCustomAvatar). Prefer that
 * crafted avatar so it carries into the new account instead of being silently
 * replaced by the generated one.
 */
import { getStoredCustomAvatar } from '@/utils/profileStorage';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';

export function pickSignupCustomAvatar(userId: string): CustomAvatarConfig {
  return resolveAvatarConfig(getStoredCustomAvatar(), userId);
}
