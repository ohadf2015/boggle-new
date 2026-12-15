import { describe, it, expect } from 'vitest';
import { avatarConfigForProgress } from '../analyticsClassroom';

describe('avatarConfigForProgress', () => {
  it('keeps a plain object config and drops strings, arrays and null', () => {
    expect(avatarConfigForProgress({ avatar_config: { bgColor: '#fff' } })).toEqual({ bgColor: '#fff' });
    expect(avatarConfigForProgress({ avatar_config: 'x.png' })).toBeNull();
    expect(avatarConfigForProgress({ avatar_config: [1] })).toBeNull();
    expect(avatarConfigForProgress({})).toBeNull();
  });
});
