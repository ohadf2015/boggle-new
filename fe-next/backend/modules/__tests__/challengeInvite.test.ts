import { beforeEach, describe, expect, it, vi } from 'vitest';

const query = vi.hoisted(() => ({
  data: null as { id: string } | null,
  error: null as { message: string } | null,
}));

vi.mock('../supabaseServer', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            gte: () => ({
              limit: () => ({
                maybeSingle: async () => ({ data: query.data, error: query.error }),
              }),
            }),
          }),
        }),
      }),
    }),
  }),
}));

import { actorAcceptedChallengeFrom } from '../challengeInvite';

describe('actorAcceptedChallengeFrom', () => {
  beforeEach(() => {
    query.data = null;
    query.error = null;
  });

  it('is false for a self-challenge or a missing row', async () => {
    expect(await actorAcceptedChallengeFrom('a', 'a')).toBe(false);
    expect(await actorAcceptedChallengeFrom('a', 'b')).toBe(false);
  });

  it('is true when the actor already played the challenger\'s board', async () => {
    query.data = { id: 'ch-1' };
    expect(await actorAcceptedChallengeFrom('actor', 'challenger')).toBe(true);
  });

  it('is false when the lookup errors — never invent an invite', async () => {
    query.data = { id: 'ch-1' };
    query.error = { message: 'boom' };
    expect(await actorAcceptedChallengeFrom('actor', 'challenger')).toBe(false);
  });
});
