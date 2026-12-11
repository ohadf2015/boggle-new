// @vitest-environment happy-dom
/* eslint-disable react/display-name */
import { vi, describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PlayerRoster } from '../PlayerRoster';

const { emotes } = vi.hoisted(() => ({ emotes: { value: {} as Record<string, { emote: string; nonce: number }> } }));

vi.mock('framer-motion', () => ({
  m: new Proxy({}, {
    get: () => React.forwardRef(({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>, ref: React.Ref<HTMLElement>) => {
      const clean: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(props)) {
        if (!['initial', 'animate', 'exit', 'transition', 'layout', 'layoutId'].includes(k)) clean[k] = v;
      }
      return React.createElement('div', { ref, ...clean }, children as React.ReactNode);
    }),
  }),
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
vi.mock('../../../../components/Avatar', () => ({ default: () => <div data-testid="avatar" /> }));
vi.mock('../../../../utils/SocketContext', () => ({ useSocket: () => ({ socket: { emit: vi.fn(), on: vi.fn(), off: vi.fn() } }) }));
vi.mock('../../../../components/ui/ConfirmationDialog', () => ({ ConfirmationDialog: () => null }));
vi.mock('@/hooks/useLobbyEmotes', () => ({ useLobbyEmotes: () => ({ emotesByUsername: emotes.value, sendEmote: vi.fn(), cooldownActive: false }) }));

const t = (k: string, p?: Record<string, string | number>) => (p?.name ? `${k}:${p.name}` : k);
const host = { username: 'Host', isHost: true };
const roster = (players: { username: string; isHost?: boolean; isBot?: boolean }[], extra: Partial<React.ComponentProps<typeof PlayerRoster>> = {}) => (
  <PlayerRoster players={players} username="Host" gameCode="ABCD" maxPlayers={8} t={t} {...extra} />
);
const seatOf = (name: string) => screen.getAllByTestId('lobby-seat').find((s) => s.dataset.player === name)!;

describe('PlayerRoster — the room feels live', () => {
  it('When a player joins and another leaves, Then it is read out', () => {
    const { rerender } = render(roster([host, { username: 'Bea' }]));
    expect(screen.getByTestId('roster-announcer')).toHaveTextContent('');
    rerender(roster([host, { username: 'Bea' }, { username: 'Alex' }]));
    expect(screen.getByTestId('roster-announcer')).toHaveTextContent('mpUi.lobby.playerJoined:Alex');
    rerender(roster([host, { username: 'Alex' }]));
    expect(screen.getByTestId('roster-announcer')).toHaveTextContent('mpUi.lobby.playerLeft:Bea');
  });

  it('When a player readies, Then their seat lights up lime', () => {
    const { rerender } = render(roster([host, { username: 'Alex' }]));
    expect(seatOf('Alex').dataset.ready).toBeUndefined();
    rerender(roster([host, { username: 'Alex' }], { readyUsernames: ['Alex'] }));
    expect(seatOf('Alex').dataset.ready).toBe('true');
    expect(seatOf('Alex').querySelector('.border-neo-lime')).not.toBeNull();
  });

  it('When someone reacts, Then the emoji floats over their own seat', () => {
    emotes.value = { Alex: { emote: 'emoteLove', nonce: 1 } };
    render(roster([host, { username: 'Alex' }]));
    expect(within(seatOf('Alex')).getByTestId('reaction-float')).toHaveTextContent('😍');
    expect(within(seatOf('Host')).queryByTestId('reaction-float')).toBeNull();
    emotes.value = {};
  });

  it('Given bot chairs are off, Then empty chairs are plain seats, not "+ BOT" buttons', () => {
    render(roster([host], { botChairs: false }));
    expect(screen.queryByRole('button', { name: 'hostView.addBot' })).toBeNull();
    expect(screen.getAllByTestId('lobby-seat-empty').length).toBeGreaterThan(0);
  });

  it('renders the footer (reactions) inside the roster', () => {
    render(roster([host], { footer: <div data-testid="roster-footer-slot" /> }));
    expect(screen.getByTestId('roster-footer-slot')).toBeInTheDocument();
  });
});
