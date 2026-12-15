/**
 * Avatar slow-load recovery: if AvatarRenderer never commits (stale WebView
 * chunk, hung dynamic import), swap the pulsing placeholder for the
 * server-drawn PNG after ~8s.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, cleanup } from '@testing-library/react';
import Avatar from '../Avatar';

vi.mock('next/dynamic', () => ({
  __esModule: true,
  default: () =>
    function HungDynamic() {
      return <div className="w-full h-full bg-neo-navy-light animate-pulse" />;
    },
}));

vi.mock('@/components/ui/skeleton', () => ({
  NeoSkeletonAvatar: ({ size, className }: { size: number; className?: string }) => (
    <div data-testid="avatar-skeleton" data-size={size} className={className} role="status" aria-busy="true" />
  ),
}));

describe('Avatar renderer timeout → server-drawn avatar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('replaces the pulsing loader with the server-drawn avatar after 8 seconds', () => {
    render(<Avatar userId="maya" />);

    expect(screen.queryByTestId('avatar-server-fallback')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(7999);
    });
    expect(screen.queryByTestId('avatar-server-fallback')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    const fallback = screen.getByTestId('avatar-server-fallback');
    expect(fallback.querySelector('img')?.getAttribute('src')).toMatch(/^\/api\/avatar\/png\/maya\/v\//);
  });
});
