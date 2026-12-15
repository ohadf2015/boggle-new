import { describe, expect, it } from 'vitest';
import { getSeededAvatarConfig } from '@/shared/types/customAvatar';
import { AvatarSchema, CreateGameSchema, JoinGameSchema } from '../socketSchemas';

const customAvatar = getSeededAvatarConfig(7);

describe('AvatarSchema', () => {
  it('accepts an avatar that carries only the new config', () => {
    expect(AvatarSchema.parse({ customAvatar })).toEqual({ customAvatar });
  });

  it('accepts an empty avatar: the server draws a generated one', () => {
    expect(AvatarSchema.parse({})).toEqual({});
  });

  it('strips the retired fields an old bundle still sends', () => {
    const old = { emoji: '🦊', color: '#FF6B6B', avatarImage: 'pizza-pete', customAvatar };
    expect(AvatarSchema.parse(old)).toEqual({ customAvatar });
  });

  it.each([
    { emoji: '', color: 'not-a-colour' },
    { emoji: null, color: null, avatarImage: null },
    { emoji: 'x'.repeat(500), avatarImage: '<script>' },
  ])('never rejects a join over a retired field: %j', (old) => {
    expect(AvatarSchema.parse(old)).toEqual({});
  });
});

describe('room payloads from an old bundle', () => {
  const avatar = { emoji: '🦊', color: '#FF6B6B', avatarImage: 'pizza-pete' };

  it('join still validates and drops the retired fields', () => {
    const parsed = JoinGameSchema.parse({ gameCode: 'ABC123', username: 'Maya', avatar });
    expect(parsed.avatar).toEqual({});
  });

  it('createGame still validates and drops the retired fields', () => {
    const parsed = CreateGameSchema.parse({ gameCode: 'ABC123', roomName: 'Room', hostUsername: 'Maya', language: 'en', avatar });
    expect(parsed.avatar).toEqual({});
  });
});
