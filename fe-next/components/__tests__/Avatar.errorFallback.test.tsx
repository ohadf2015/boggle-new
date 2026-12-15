/**
 * Avatar renderer-chunk failure: the lazy AvatarRenderer must not leave an empty
 * disc, and must never swap in a letter or a coloured circle for the player.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import Avatar from '../Avatar';

vi.mock('@/components/avatar/AvatarRenderer', () => ({
  __esModule: true,
  default: function Boom(): never {
    throw new Error('AvatarRenderer chunk failed');
  },
}));

vi.mock('@/components/ui/skeleton', () => ({
  NeoSkeletonAvatar: ({ size, className }: { size: number; className?: string }) => (
    <div data-testid="avatar-skeleton" data-size={size} className={className} role="status" aria-busy="true" />
  ),
}));

const SAMPLE_CUSTOM_AVATAR: CustomAvatarConfig = {
  gender: 'female',
  base: 'heart',
  skinColor: '#FFDBB4',
  hair: 'bob',
  hairColor: '#2C1B18',
  eyes: 'sparkle',
  mouth: 'smile',
  accessory: 'crown',
  accessoryColor: '#FFD700',
  bgColor: '#FF1493',
};

const USER_ID = '0b9f3a52-6a1d-4c55-9a53-0d3a2f7f1c11';

describe('Avatar renderer throw → server-drawn avatar', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('given no saved avatar, when the renderer throws, then the PNG route draws the same generated face', async () => {
    render(<Avatar userId="maya" />);
    const fallback = await screen.findByTestId('avatar-server-fallback');
    expect(fallback.querySelector('img')?.getAttribute('src')).toMatch(/^\/api\/avatar\/png\/maya\/v\//);
    expect(fallback).toHaveTextContent('');
  });

  it('given a saved avatar of an account, when the renderer throws, then the PNG route draws the saved face', async () => {
    render(<Avatar customAvatar={SAMPLE_CUSTOM_AVATAR} userId={USER_ID} />);
    const fallback = await screen.findByTestId('avatar-server-fallback');
    expect(fallback.querySelector('img')?.getAttribute('src')).toContain(`/api/avatar/png/${USER_ID}/v/`);
  });

  it('given a saved avatar the server cannot look up, when the renderer throws, then no other face is shown', async () => {
    render(<Avatar customAvatar={SAMPLE_CUSTOM_AVATAR} userId="Trump Bot" />);
    const fallback = await screen.findByTestId('avatar-server-fallback');
    expect(fallback.querySelector('img')).toBeNull();
    expect(fallback).toHaveTextContent('');
  });
});
