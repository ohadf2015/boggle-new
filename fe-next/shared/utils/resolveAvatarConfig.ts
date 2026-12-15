import { getSeededAvatarConfig, hashString, type CustomAvatarConfig } from '../types/customAvatar';

/** The saved avatar, or the generated one every screen draws for this seed (user id, else player id, else name). */
export function resolveAvatarConfig(saved: CustomAvatarConfig | null | undefined, seed: string | null | undefined): CustomAvatarConfig {
  return saved ?? getSeededAvatarConfig(hashString(seed || 'guest'));
}

export type AvatarsByName = Record<string, CustomAvatarConfig | undefined>;

export function avatarsByName(
  players: ReadonlyArray<string | { username: string; avatar?: { customAvatar?: CustomAvatarConfig | null } | null }> | null | undefined,
): AvatarsByName {
  return Object.fromEntries((players ?? []).map((p) => (typeof p === 'string' ? [p, undefined] : [p.username, p.avatar?.customAvatar ?? undefined])));
}
