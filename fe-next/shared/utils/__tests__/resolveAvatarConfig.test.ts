import { describe, expect, it } from 'vitest';
import { getSeededAvatarConfig, hashString, isValidCustomAvatar } from '@/shared/types/customAvatar';
import { avatarsByName, resolveAvatarConfig } from '../resolveAvatarConfig';

describe('resolveAvatarConfig', () => {
  it('returns a saved config untouched', () => {
    const saved = getSeededAvatarConfig(1);
    expect(resolveAvatarConfig(saved, 'someone-else')).toBe(saved);
  });

  it.each([null, undefined])('generates the same valid face for the same seed when the config is %s', (missing) => {
    const first = resolveAvatarConfig(missing, 'user-1');
    expect(isValidCustomAvatar(first)).toBe(true);
    expect(resolveAvatarConfig(missing, 'user-1')).toEqual(first);
    expect(first).toEqual(getSeededAvatarConfig(hashString('user-1')));
  });

  it('gives different players different faces', () => {
    expect(resolveAvatarConfig(null, 'user-1')).not.toEqual(resolveAvatarConfig(null, 'user-2'));
  });

  it.each([null, undefined, ''])('still draws a face when an untyped row has no id (%s)', (seed) => {
    expect(isValidCustomAvatar(resolveAvatarConfig(null, seed))).toBe(true);
  });
});

describe('avatarsByName', () => {
  it('maps names to saved configs and leaves the rest to the generated face', () => {
    const saved = getSeededAvatarConfig(1);
    expect(avatarsByName(['Ann', { username: 'Bo', avatar: { customAvatar: saved } }, { username: 'Cy', avatar: null }])).toEqual({ Ann: undefined, Bo: saved, Cy: undefined });
    expect(avatarsByName(null)).toEqual({});
  });
});
