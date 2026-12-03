// @vitest-environment happy-dom
import { renderHook, waitFor } from '@testing-library/react';
import { useHuntChase } from '../useHuntChase';

const base = { enabled: true, puzzleDate: '2026-10-10', language: 'en', playerId: 'me', guestFingerprint: null, liveScore: 1950 };

describe('useHuntChase', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ efficiency_score: 2000, solved: true }, { efficiency_score: 2100, solved: true, player_id: 'me' }], totalPlayers: 2 }),
    }) as unknown as typeof fetch;
  });

  it('Given a found word and a player ahead today, Then it names the place and the gap, leaving out the player themself', async () => {
    const { result } = renderHook(() => useHuntChase({ ...base, wordsFound: 1 }));
    await waitFor(() => expect(result.current).toEqual({ kind: 'behind', rank: 2, next: 1, gap: 51 }));
  });

  it('Given no word found yet, Then it claims no standing', async () => {
    const { result } = renderHook(() => useHuntChase({ ...base, wordsFound: 0 }));
    await waitFor(() => expect(vi.mocked(global.fetch)).toHaveBeenCalled());
    expect(result.current).toBeNull();
  });
});
