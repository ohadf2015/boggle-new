/**
 * The entry feels live (redesign 2026-12): a pulse line counts who is playing
 * right now across every open room (the same socket-fed room list the arenas
 * show; no new request) and shows a few of their faces.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import type { ActiveRoom } from '@/shared/types/game';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${p.count}` : k) }),
}));
vi.mock('@/components/multiplayer/AvatarStack', () => ({
  __esModule: true,
  default: ({ avatars, totalCount }: { avatars: unknown[]; totalCount: number }) => (
    <div data-testid="avatar-stack" data-shown={avatars.length} data-total={totalCount} />
  ),
}));

import { EntryLivePulse } from '../EntryLivePulse';

const room = (over: Partial<ActiveRoom>): ActiveRoom => ({
  gameCode: 'AAAAAA', roomName: 'r', language: 'en', playerCount: 1, gameState: 'waiting', isRanked: false, createdAt: 1, ...over,
});

describe('EntryLivePulse', () => {
  it('counts players across all open rooms, every language', () => {
    render(
      <EntryLivePulse
        rooms={[
          room({ gameCode: 'A1', playerCount: 3, language: 'en' }),
          room({ gameCode: 'B2', playerCount: 4, language: 'he', gameState: 'in-progress' }),
        ]}
      />,
    );
    expect(screen.getByTestId('entry-live-pulse').textContent).toContain('mpUi.entry.playingNow:7');
  });

  it('shows the faces of players in those rooms', () => {
    render(
      <EntryLivePulse
        rooms={[
          room({ gameCode: 'A1', playerCount: 2, playerAvatars: [{ username: 'a' }, { username: 'b' }] }),
          room({ gameCode: 'B2', playerCount: 1, playerAvatars: [{ username: 'c' }] }),
        ]}
      />,
    );
    const stack = screen.getByTestId('avatar-stack');
    expect(stack.getAttribute('data-shown')).toBe('3');
    expect(stack.getAttribute('data-total')).toBe('3');
  });

  it('an empty arena gets a mascot line, never a sad zero', () => {
    render(<EntryLivePulse rooms={[]} />);
    const pulse = screen.getByTestId('entry-live-pulse');
    expect(pulse.textContent).toContain('mpUi.entry.liveQuiet');
    expect(pulse.textContent).not.toMatch(/:0\b/);
    expect(screen.queryByTestId('avatar-stack')).toBeNull();
  });

  it('while the first list loads it holds its height without claiming anything', () => {
    render(<EntryLivePulse rooms={[]} loading />);
    const pulse = screen.getByTestId('entry-live-pulse');
    expect(pulse.getAttribute('aria-hidden')).toBe('true');
    expect(pulse.textContent).not.toContain('liveQuiet');
  });

  it('the live dot only pings under motion-safe', () => {
    render(<EntryLivePulse rooms={[room({ playerCount: 2 })]} />);
    const ping = screen.getByTestId('entry-live-dot-ping');
    expect(ping.className).toMatch(/motion-safe:animate-ping/);
    expect(ping.className).not.toMatch(/(^|\s)animate-ping/);
  });
});
