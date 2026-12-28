/**
 * The entry body (redesign 2026-12): ONE hierarchy. A live hero (identity,
 * who is playing right now) with TWO big choices — PLAY NOW and PLAY WITH
 * FRIENDS — then quiet links: "Have a code?" (expands the code boxes in place),
 * "Create room" (the full create sheet) and, on phones, "Browse open games",
 * which scrolls to the open-games list below the hero. Desktop/TV keep two
 * columns: the hero left, the open games right. No hero art; the one link out is the featured 3D room.
 */
import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ActiveRoom } from '@/shared/types/game';

const markGuidanceShown = vi.fn();
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));
vi.mock('@/utils/contextualGuidanceStorage', () => ({ shouldShowGuidance: () => true, markGuidanceShown: () => markGuidanceShown() }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: true }) }));
vi.mock('@/components/multiplayer/CrazyGamesFriendsStrip', () => ({ __esModule: true, default: () => null }));
vi.mock('../EntryIdentity', () => ({ EntryIdentity: () => <div data-testid="entry-identity" /> }));
const net = { online: true, rttMs: 20 };
vi.mock('@/hooks/useNetworkState', () => ({ useNetworkState: () => net }));
vi.mock('@/utils/posthogEngagement', () => ({ trackMpRoomJoinClicked: vi.fn(), trackMpRoomJoinBlocked: vi.fn() }));
const track = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));

import RoomListView from '../../RoomListView';

const rooms: ActiveRoom[] = [
  { gameCode: 'ABC123', roomName: 'Test Room 1', playerCount: 3, language: 'en', gameState: 'waiting', isRanked: false, createdAt: 1 },
  { gameCode: 'DEF456', roomName: 'Test Room 2', playerCount: 1, language: 'he', gameState: 'in-progress', isRanked: false, createdAt: 2 },
];
const props = {
  activeRooms: rooms, roomsLoading: false, onRefreshRooms: vi.fn(), onRoomClick: vi.fn(), onCreateRoom: vi.fn(),
  onQuickPlay: vi.fn(), onPlayWithFriends: vi.fn(),
  onJoinCode: vi.fn(), roomLanguage: 'en' as const, onRoomLanguageChange: vi.fn(),
};

describe('RoomListView (entry body)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    net.online = true;
  });

  it('leads with identity, the live pulse and the two big choices, then the open games', () => {
    render(<RoomListView {...props} />);
    const hero = screen.getByTestId('entry-hero');
    expect(hero).toContainElement(screen.getByTestId('entry-identity'));
    expect(hero).toContainElement(screen.getByTestId('entry-live-pulse'));
    expect(hero).toContainElement(screen.getByTestId('arena-quick-start'));
    expect(hero).toContainElement(screen.getByTestId('entry-play-friends'));
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1);
    // The open games come after the hero in reading order.
    expect(hero.compareDocumentPosition(screen.getByTestId('entry-open-games')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('PLAY NOW fires quick play; PLAY WITH FRIENDS fires the one-tap private room', () => {
    render(<RoomListView {...props} />);
    fireEvent.click(screen.getByTestId('arena-quick-start'));
    fireEvent.click(screen.getByTestId('entry-play-friends'));
    expect(props.onQuickPlay).toHaveBeenCalledTimes(1);
    expect(props.onPlayWithFriends).toHaveBeenCalledTimes(1);
  });

  it('"Have a code?" keeps the code boxes folded until asked, then opens them in place', () => {
    render(<RoomListView {...props} />);
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    const toggle = screen.getByTestId('entry-code-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
    expect(track).toHaveBeenCalledWith('mp_entry_choice', { choice: 'code' });
  });

  it('a complete code joins through onJoinCode', () => {
    render(<RoomListView {...props} />);
    fireEvent.click(screen.getByTestId('entry-code-toggle'));
    fireEvent.paste(screen.getAllByRole('textbox')[0], { clipboardData: { getData: () => 'xwuct4' } });
    expect(props.onJoinCode).toHaveBeenCalledWith('XWUCT4');
  });

  it('one quiet CREATE ROOM link (the full sheet) — no create button twice', () => {
    render(<RoomListView {...props} />);
    expect(screen.getAllByRole('button', { name: /mpUi\.entry\.create\b/ })).toHaveLength(1);
    const create = screen.getByTestId('entry-create-link');
    expect(create.className).not.toMatch(/\bbg-neo-(?!navy\b)[a-z-]+(?![/\w])/);
    fireEvent.click(create);
    expect(props.onCreateRoom).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('mp_entry_choice', { choice: 'create' });
  });

  it('phones: "Browse open games" names how many and scrolls to the list', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<RoomListView {...props} />);
    const browse = screen.getByTestId('entry-browse-link');
    expect(browse.className).toMatch(/lg:hidden/);
    expect(browse.textContent).toContain('2');
    fireEvent.click(browse);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('mp_entry_choice', { choice: 'browse' });
  });

  it('no open games: no browse link to an empty list', () => {
    render(<RoomListView {...props} activeRooms={[]} />);
    expect(screen.queryByTestId('entry-browse-link')).toBeNull();
  });

  it('desktop: two columns, the hero left and the open games right', () => {
    render(<RoomListView {...props} />);
    expect(screen.getByTestId('entry-body').className).toMatch(/lg:grid-cols-/);
  });

  it('no hero art, no links out of multiplayer (not even on CrazyGames)', () => {
    const { container } = render(<RoomListView {...props} />);
    expect(container.querySelector('img[src*="arena-hub-hero"]')).toBeNull();
    expect(container.querySelector('a[href]')).toBeNull();
  });

  it('never auto-shows a tutorial and writes no guidance flag', () => {
    render(<RoomListView {...props} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(markGuidanceShown).not.toHaveBeenCalled();
  });

  it('offline: CREATE ROOM goes inert like the two choices', () => {
    net.online = false;
    render(<RoomListView {...props} />);
    const create = screen.getByTestId('entry-create-link');
    expect(create).toBeDisabled();
    fireEvent.click(create);
    expect(props.onCreateRoom).not.toHaveBeenCalled();
  });
});
