// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';

const { share, copied } = vi.hoisted(() => ({ share: vi.fn(), copied: { value: false } }));
vi.mock('../useRoomInvite', () => ({
  useRoomInvite: (args: { hostName?: string }) => ({ joinUrl: `https://x.test/en?room=ABC&host=${args.hostName}`, share, copy: vi.fn(), copied: copied.value }),
}));
vi.mock('@/hooks/useMasterMute', () => ({ useMasterMute: () => ({ allMuted: false, toggle: vi.fn(), label: 'music.mute', title: 'music.soundOn' }) }));
vi.mock('@/contexts/NavigationContext', () => ({ useRegisterHeaderAudioControl: vi.fn() }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }) }));

import { QuickReactions } from '../QuickReactions';
import { ReactionFloat } from '../ReactionFloat';
import { LobbyInviteHero } from '../LobbyInviteHero';
import { LobbyMoreMenu, LobbyMoreRow } from '../LobbyMoreMenu';
import { LOBBY_EMOTES } from '@/lib/lobby/lobbyEmotes';

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);

describe('QuickReactions — one tap, always in view', () => {
  it('shows every lobby reaction as its own labelled button (no tray to open)', () => {
    render(<QuickReactions onReact={vi.fn()} t={t} />);
    const group = screen.getByRole('group', { name: 'mpUi.lobby.reactions' });
    expect(within(group).getAllByRole('button')).toHaveLength(LOBBY_EMOTES.length);
    expect(screen.queryByTestId('emote-trigger')).toBeNull();
  });

  it('When a reaction is tapped, Then it is sent at once', () => {
    const onReact = vi.fn();
    render(<QuickReactions onReact={onReact} t={t} />);
    fireEvent.click(screen.getByRole('button', { name: 'lobby.emote.love' }));
    expect(onReact).toHaveBeenCalledWith('emoteLove');
  });

  it('During the cooldown, Then the row is disabled', () => {
    render(<QuickReactions onReact={vi.fn()} t={t} disabled />);
    for (const b of screen.getAllByRole('button')) expect(b).toBeDisabled();
  });
});

describe('ReactionFloat — the reaction rises over the sender', () => {
  it('shows the emoji as decoration (the avatar face already changes for screen readers)', () => {
    render(<ReactionFloat emote="emoteLaugh" />);
    const f = screen.getByTestId('reaction-float');
    expect(f).toHaveTextContent('😂');
    expect(f).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('LobbyInviteHero — the one obvious way to bring friends', () => {
  beforeEach(() => { share.mockClear(); copied.value = false; });

  it('Given an empty room, Then a big Invite friends button leads, and it shares the link that names the host', () => {
    render(<LobbyInviteHero gameCode="ABC" hostName="Dana" t={t} emphasis="hero" utmSource="lobby-hero" />);
    const card = screen.getByTestId('lobby-invite-hero');
    expect(card).toHaveAttribute('data-emphasis', 'hero');
    const button = within(card).getByTestId('lobby-invite-button');
    expect(button).toHaveTextContent('mpUi.lobby.inviteTitle');
    expect(button.className).toMatch(/\bbg-neo-cyan(?![/\w-])/);
    fireEvent.click(button);
    expect(share).toHaveBeenCalledTimes(1);
  });

  it('Given friends already in, Then the invite steps back to a quiet outlined row', () => {
    render(<LobbyInviteHero gameCode="ABC" hostName="Dana" t={t} emphasis="quiet" utmSource="lobby-hero" />);
    const button = screen.getByTestId('lobby-invite-button');
    expect(button.className).not.toMatch(/\bbg-neo-cyan(?![/\w-])/);
    expect(button.className).toContain('border-neo-cyan');
  });

  it('When the link was copied instead of shared, Then the button says so', () => {
    copied.value = true;
    render(<LobbyInviteHero gameCode="ABC" hostName="Dana" t={t} emphasis="hero" utmSource="lobby-hero" />);
    expect(screen.getByTestId('lobby-invite-button')).toHaveTextContent('share.linkCopied');
  });
});

describe('LobbyMoreMenu — the extras live behind one control', () => {
  it('starts closed; one tap opens the tray with its rows', () => {
    const onChat = vi.fn();
    render(
      <LobbyMoreMenu t={t} unread={0}>
        {(close) => <LobbyMoreRow testId="more-chat" label="mpUi.lobby.chat" onSelect={() => { close(); onChat(); }} />}
      </LobbyMoreMenu>,
    );
    expect(screen.queryByTestId('lobby-more-sheet')).toBeNull();
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    const sheet = screen.getByTestId('lobby-more-sheet');
    fireEvent.click(within(sheet).getByTestId('more-chat'));
    expect(onChat).toHaveBeenCalled();
    expect(screen.queryByTestId('lobby-more-sheet')).toBeNull();
  });

  it('badges the More button while chat messages wait', () => {
    render(<LobbyMoreMenu t={t} unread={3}>{() => null}</LobbyMoreMenu>);
    expect(within(screen.getByTestId('lobby-more-button')).getByTestId('lobby-more-unread')).toHaveTextContent('3');
  });

  it('keeps the mute control in the tray and still stands the global sound button down', async () => {
    const { useRegisterHeaderAudioControl } = await import('@/contexts/NavigationContext');
    render(<LobbyMoreMenu t={t} unread={0}>{() => null}</LobbyMoreMenu>);
    expect(useRegisterHeaderAudioControl).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    expect(screen.getByTestId('lobby-audio-button')).toBeInTheDocument();
  });
});
