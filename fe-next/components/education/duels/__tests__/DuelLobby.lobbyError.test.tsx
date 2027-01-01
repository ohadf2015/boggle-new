// @ts-nocheck
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import DuelLobby from '../DuelLobby';
import { useDuelSocket } from '@/hooks/useDuelSocket';

vi.mock('@/hooks/useDuelSocket');
vi.mock('@/lib/supabase/education/duels', () => ({
  getPendingDuelsForStudent: vi.fn(async () => ({ data: [], error: null })),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', dir: 'ltr', t: (key: string) => key }),
}));

describe('DuelLobby when the lobby cannot open', () => {
  const on: Record<string, (data: unknown) => void> = {};
  const listen = (name: string) => (cb) => { on[name] = cb; return () => {}; };
  const socket = {
    joinLobby: vi.fn(), leaveLobby: vi.fn(), acceptChallenge: vi.fn(), declineChallenge: vi.fn(),
    onLobbyUpdate: listen('update'), onError: listen('error'), onChallengeReceived: () => () => {},
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    (useDuelSocket as any).mockReturnValue(socket);
    await act(async () => { render(<DuelLobby classroomId="c1" studentId="s1" lessons={[]} />); });
  });

  it('offers a retry that asks to join again', () => {
    act(() => on.error({ message: 'x', code: 'LOBBY_UNAVAILABLE' }));
    fireEvent.click(screen.getByText('wordQuest.retry'));
    expect(socket.joinLobby).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('wordQuest.retry')).toBeNull();
  });

  it('goes back to the roster once it arrives', () => {
    act(() => on.error({ message: 'x', code: 'LOBBY_UNAVAILABLE' }));
    act(() => on.update({ availableOpponents: [{ userId: 's2', displayName: 'Noa' }] }));
    expect(screen.getByText('Noa')).toBeInTheDocument();
    expect(screen.queryByText('wordQuest.retry')).toBeNull();
  });

  it('ignores other errors', () => {
    act(() => on.error({ message: 'Rate limited' }));
    expect(screen.queryByText('wordQuest.retry')).toBeNull();
  });
});
